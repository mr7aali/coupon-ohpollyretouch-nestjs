/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let messages: string[] | null = null;

    if (exception instanceof PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;

        const fields =
          (exception.meta as any)?.driverAdapterError?.cause?.constraint
            ?.fields ?? [];

        message = 'Duplicate value';
        messages = fields.map((field: string) => `${field} already exists`);
      } else if (exception.code === 'P2003') {
        status = HttpStatus.BAD_REQUEST;

        const constraint = (exception.meta as any)?.driverAdapterError?.cause
          ?.constraint?.index;

        let fieldName = 'reference';

        if (constraint) {
          fieldName = constraint.replace(/^.*?_/, '').replace(/_fkey$/, '');
        }

        message = 'Invalid reference';
        messages = [`${fieldName} does not exist or is invalid`];
      }
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse();

      if (typeof responseBody === 'string') {
        message = responseBody;
      } else if (typeof responseBody === 'object' && responseBody !== null) {
        const errorBody = responseBody as { message?: string | string[] };

        if (Array.isArray(errorBody.message)) {
          message = 'Validation failed';
          messages = errorBody.message;
        } else if (typeof errorBody.message === 'string') {
          message = errorBody.message;
        }
      }
    } else if (exception instanceof TypeError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Invalid or missing request data';
      messages = [exception.message];
    } else if (exception instanceof ReferenceError) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Server configuration error';
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    this.logger.error(
      `${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      messages,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    });
  }
}
