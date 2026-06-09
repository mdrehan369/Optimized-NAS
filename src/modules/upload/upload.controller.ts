import {
  FastifyInstance,
  FastifyPluginCallback,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { UploadService } from "@/modules/upload/upload.service.js";
import { asyncHandler } from "@/utils/asyncHandler.utils.js";
import { ApiError, ApiResponse } from "@/utils/apiResponse.utils.js";
import { STATUS_CODE } from "@/constants/constants.js";
import { GetFileId } from "@/schemas/upload.schemas.js";
import { checkMongooseObjectTypeHook } from "@/hooks/pre.hooks.js";
import path from "node:path";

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
    "/:directoryId",
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const user = fastify.user;
      const directoryId = (req.params as any).directoryId || null;
      const file = await req.file();
      if (!file) throw new ApiError(STATUS_CODE.NOT_FOUND, "File not found!");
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

  fastify.get(
    "/:fileId",
    { schema: GetFileId },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const fileId = (req.params as any).fileId;

      const { code, error, data } =
        await fastify.uploadService.getFileById(fileId);

      if (error) throw new ApiError(code, error).send(reply);
      const filePath = path.join("/", data!.user.username, data!.file.path);
      return reply.download(filePath);
    },
  );

  fastify.delete(
    "/:fileId",
    {
      schema: GetFileId,
      preValidation: checkMongooseObjectTypeHook("fileId"),
    },
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const user = fastify.user;
      if (!user)
        throw new ApiError(STATUS_CODE.UNAUTHORIZED, "User not logged in!");

      const fileId = (req.params as any).fileId;
      const { code, error, data } = await fastify.uploadService.deleteFile(
        user._id,
        fileId,
      );

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, {}, "Deleted!").send(reply);
    }),
  );
  done();
};
