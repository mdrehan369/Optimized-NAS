import {
  FastifyInstance,
  FastifyPluginCallback,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { UploadService } from "./upload.service.js";
import { asyncHandler } from "@/utils/asyncHandler.utils.js";
import { ApiError, ApiResponse } from "@/utils/apiResponse.utils.js";
import { STATUS_CODE } from "@/constants/constants.js";

export const uploadController: FastifyPluginCallback = (
  instance,
  opts,
  done,
) => {
  instance.decorate("uploadService", new UploadService());
  const fastify = instance as FastifyInstance & {
    uploadService: UploadService;
  };

  fastify.post(
    "/",
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      let file = null;
      let directoryId = "" as any;

      for await (const part of req.parts()) {
        if (part.type === "file") file = part;
        else if (part.fieldname === "directoryId" && part.type === "field")
          directoryId = part.value as any;
      }
      if (!file)
        throw new ApiError(STATUS_CODE.NOT_FOUND, "File not found").send(reply);

      const user = fastify.user;
      if (!user)
        throw new ApiError(STATUS_CODE.UNAUTHORIZED, "User not logged in!");
      const { code, error, data } = await fastify.uploadService.createFile(
        user._id,
        file,
        directoryId,
      );

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { data }, "Created!").send(reply);
    }),
  );

  done();
};
