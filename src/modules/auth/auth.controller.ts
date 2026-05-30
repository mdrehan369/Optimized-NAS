import {
  CreateUserPayloadSchema,
  LoginUserPayloadSchema,
} from "@/schemas/auth.schemas.js";
import {
  CreateUserPayloadType,
  LoginUserPayloadType,
} from "@/types/auth.types.js";
import { ApiError, ApiResponse } from "@/utils/apiResponse.utils.js";
import { asyncHandler } from "@/utils/asyncHandler.utils.js";
import {
  FastifyInstance,
  FastifyPluginCallback,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { AuthService } from "@/modules/auth/auth.service.js";
import { STATUS_CODE } from "@/constants/constants.js";

export const authController: FastifyPluginCallback = (instance, opts, done) => {
  instance.decorate("authService", new AuthService());
  const fastify = instance as FastifyInstance & {
    authService: AuthService;
  };
  fastify.post(
    "/",
    { schema: CreateUserPayloadSchema },
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const payload = req.body as CreateUserPayloadType;
      const { error, code, data } =
        await fastify.authService.createUser(payload);

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { data }, "Created!").send(reply);
    }),
  );

  fastify.get(
    "/",
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const { code, error, data } = await fastify.authService.getAllUsers();
      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { data }, "Fetched!").send(reply);
    }),
  );

  fastify.get(
    "/me",
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const user = fastify.user;
      if (!user)
        throw new ApiError(
          STATUS_CODE.UNAUTHORIZED,
          "User not authenticated",
        ).send(reply);

      return new ApiResponse(STATUS_CODE.SUCCESS, { user }, "Fetched!");
    }),
  );

  fastify.post(
    "/login",
    { schema: LoginUserPayloadSchema },
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      const body = req.body as LoginUserPayloadType;
      const { code, error, data } = await fastify.authService.loginUser(body);

      if (error) throw new ApiError(code, error).send(reply);

      return new ApiResponse(code, { ...data }, "Logged in!");
    }),
  );

  fastify.get(
    "/logout",
    {},
    asyncHandler(async (req: FastifyRequest, reply: FastifyReply) => {
      return new ApiResponse(STATUS_CODE.SUCCESS, {}, "Logged out!").send(
        reply,
      );
    }),
  );

  done();
};
