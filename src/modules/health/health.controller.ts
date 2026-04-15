import { STATUS_CODE } from "@/constants/constants.js";
import { ApiResponse } from "@/utils/apiResponse.utils.js";
import { asyncHandler } from "@/utils/asyncHandler.utils.js";
import { FastifyPluginCallback, FastifyReply, FastifyRequest } from "fastify";

export const healthController: FastifyPluginCallback = (
  instance,
  opts,
  done,
) => {
  instance.get(
    "/ready",
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      return new ApiResponse(STATUS_CODE.SUCCESS, {}, "Backend is ready!").send(
        reply,
      );
    }),
  );

  done();
};
