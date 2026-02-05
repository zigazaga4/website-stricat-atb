/**
 * API Logger Middleware
 * 
 * Automatically logs all API requests and responses
 */

import { NextRequest, NextResponse } from 'next/server';
import { logAPIRequest } from './logging-service';

/**
 * Wrap an API route handler with automatic logging
 */
export function withAPILogging(
  handler: (request: NextRequest, ...args: unknown[]) => Promise<NextResponse>,
  options?: {
    logRequestBody?: boolean;
    logResponseBody?: boolean;
  }
) {
  return async (request: NextRequest, ...args: unknown[]): Promise<NextResponse> => {
    const startTime = Date.now();
    const url = request.url;
    const method = request.method;

    let requestBody: unknown = undefined;
    if (options?.logRequestBody && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      try {
        // Clone the request to read the body without consuming it
        const clonedRequest = request.clone();
        requestBody = await clonedRequest.json();
      } catch {
        // Body might not be JSON or already consumed
      }
    }
    
    try {
      // Call the actual handler
      const response = await handler(request, ...args);
      
      const responseTime = Date.now() - startTime;
      const statusCode = response.status;

      let responseBody: unknown = undefined;
      if (options?.logResponseBody) {
        try {
          // Clone the response to read the body
          const clonedResponse = response.clone();
          responseBody = await clonedResponse.json();
        } catch {
          // Body might not be JSON
        }
      }
      
      // Log the request
      await logAPIRequest(url, method, statusCode, responseTime, {
        metadata: {
          requestBody: requestBody ? JSON.stringify(requestBody).substring(0, 1000) : undefined,
          responseBody: responseBody ? JSON.stringify(responseBody).substring(0, 1000) : undefined,
        },
      });
      
      return response;
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      // Log the error
      await logAPIRequest(url, method, 500, responseTime, {
        errorType: error instanceof Error ? error.name : 'Unknown',
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        metadata: {
          requestBody: requestBody ? JSON.stringify(requestBody).substring(0, 1000) : undefined,
        },
      });
      
      // Re-throw the error
      throw error;
    }
  };
}

/**
 * Create a logging wrapper for API routes
 */
export function createAPILogger(endpoint: string) {
  return {
    async logRequest(
      method: string,
      statusCode: number,
      responseTime: number,
      additionalData?: Record<string, unknown>
    ) {
      await logAPIRequest(endpoint, method, statusCode, responseTime, additionalData);
    },
  };
}

