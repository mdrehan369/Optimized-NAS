import { FastifyReply, FastifyRequest, RouteHandlerMethod } from "fastify";
import { ApiError } from "@/utils/apiResponse.utils.js";
import { STATUS_CODE } from "@/constants/constants.js";

const asyncHandler = <T extends RouteHandlerMethod>(fn: T): T => {
  return async function (
    this: ThisParameterType<T>,
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      return await fn.call(this, request, reply);
    } catch (error: unknown) {
      if (reply.sent) {
        request.log.warn(
          { err: error },
          `Error occurred after response was already sent for ${request.method} ${request.url}`,
        );
        return;
      }

      request.log.error(
        { err: error },
        `Error in handler for ${request.method} ${request.url}`,
      );

      if (error instanceof ApiError) {
        throw error;
      }
      const errToLog =
        error instanceof Error ? error : new Error(String(error));

      throw new ApiError(
        STATUS_CODE.INTERNAL_SERVER_ERROR,
        errToLog.message || "Some error occurred",
        [errToLog],
      );
    }
  } as T;
};

export { asyncHandler };
