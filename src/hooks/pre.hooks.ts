import { STATUS_CODE } from "@/constants/constants.js";
import { ApiError } from "@/utils/apiResponse.utils.js";
import { FastifyReply, FastifyRequest } from "fastify";
import { isValidObjectId } from "mongoose";

export const checkMongooseObjectTypeHook = (key: string) => {
  return async (req: FastifyRequest, reply: FastifyReply) => {
    const id = (req.params as any)[key];
    if (!isValidObjectId(id))
      throw new ApiError(STATUS_CODE.BAD_REQUEST, "Invalid object ID").send(
        reply,
      );
  };
};
