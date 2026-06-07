import {
  FastifyInstance,
  FastifyPluginCallback,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { DirectoryService } from "@/modules/directory/directory.service.js";
import {
  CreateDirectoryPayloadSchema,
  GetDirectoryContentSchema,
  GetDirectoryIdSchema,
  GetFileIdSchema,
  GetFileSchema,
} from "@/schemas/directory.schemas.js";
import { asyncHandler } from "@/utils/asyncHandler.utils.js";
import { ApiError, ApiResponse } from "@/utils/apiResponse.utils.js";
import { STATUS_CODE } from "@/constants/constants.js";
import { CreateDirectoryPayloadType } from "@/types/directory.types.js";
import path from "node:path";

export const directoryController: FastifyPluginCallback = (
  instance,
  opts,
  done,
) => {
  instance.decorate("directoryService", new DirectoryService());

  const fastify = instance as FastifyInstance & {
    directoryService: DirectoryService;
  };

  fastify.post(
    "/",
    { schema: CreateDirectoryPayloadSchema },
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const body = req.body as CreateDirectoryPayloadType;
      const user = fastify.user;
      if (!user)
        throw new ApiError(
          STATUS_CODE.UNAUTHORIZED,
          "User not logged in!",
        ).send(reply);

      const { code, error, data } =
        await fastify.directoryService.createDirectory(body, user._id);

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { data }, "Created!");
    }),
  );

  fastify.get(
    "/home",
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const user = fastify.user;
      if (!user)
        throw new ApiError(
          STATUS_CODE.UNAUTHORIZED,
          "User not logged in!",
        ).send(reply);

      const { code, error, data } =
        await fastify.directoryService.getHomeDirectoryService(user._id);

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { data }, "Fetched!").send(reply);
    }),
  );

  fastify.get(
    "/file/:fileId",
    { schema: GetFileSchema },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const fileId = (req.params as any).fileId;

      const { code, error, data } =
        await fastify.directoryService.getFileByIdService(fileId);

      if (error) throw new ApiError(code, error).send(reply);
      const filePath = path.join("/", data!.user.username, data!.file.path);
      return reply.download(filePath);
    },
  );

  fastify.delete(
    "/file/:fileId",
    { schema: GetFileIdSchema },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const fileId = (req.params as any).fileId;

      const user = fastify.user;
      if (!user)
        throw new ApiError(
          STATUS_CODE.UNAUTHORIZED,
          "User not logged in!",
        ).send(reply);

      const { code, error, data } =
        await fastify.directoryService.deleteFileByIdService(fileId, user._id);

      if (error) throw new ApiError(code, error).send(reply);
      return new ApiResponse(code, {}, "Deleted!").send(reply);
    },
  );

  fastify.get(
    "/:directoryId",
    { schema: GetDirectoryContentSchema },
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const user = fastify.user;
      if (!user)
        throw new ApiError(
          STATUS_CODE.UNAUTHORIZED,
          "User not logged in!",
        ).send(reply);

      const directoryId = (req.params as any).directoryId;

      const { code, error, data } =
        await fastify.directoryService.getContentsOfDirectoryService(
          directoryId,
          user._id,
        );

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { data }, "Fetched!");
    }),
  );

  fastify.delete(
    "/:directoryId",
    { schema: GetDirectoryIdSchema },
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const user = fastify.user;
      if (!user)
        throw new ApiError(
          STATUS_CODE.UNAUTHORIZED,
          "User not logged in!",
        ).send(reply);

      const directoryId = (req.params as any).directoryId;

      const { code, error, data } =
        await fastify.directoryService.deleteDirectoryByIdService(
          directoryId,
          user._id,
        );

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, {}, "Fetched!");
    }),
  );

  done();
};
