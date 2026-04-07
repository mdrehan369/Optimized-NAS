import { STATUS_CODE } from "@/constants/constants";
import { ApiResponse } from "@/utils/apiResponse.utils";
import { asyncHandler } from "@/utils/asyncHandler.utils";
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
