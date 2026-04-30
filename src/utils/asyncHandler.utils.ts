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
      const errToLog =
        error instanceof Error ? error : new Error(String(error));
      request.log.error(
        { err: errToLog },
        `Error in handler for ${request.method} ${request.url}`,
      );

      throw new ApiError(
        STATUS_CODE.INTERNAL_SERVER_ERROR,
        "Some error occured",
        [errToLog],
      );
    }
  } as T;
};

export { asyncHandler };
