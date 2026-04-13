import {
  FastifyInstance,
  FastifyPluginCallback,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { DirectoryService } from "./directory.service";
import { CreateDirectoryPayloadSchema } from "@/schemas/directory.schemas";
import { asyncHandler } from "@/utils/asyncHandler.utils";
import { ApiError, ApiResponse } from "@/utils/apiResponse.utils";
import { STATUS_CODE } from "@/constants/constants";
import { CreateDirectoryPayloadType } from "@/types/directory.types";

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

  done();
};
