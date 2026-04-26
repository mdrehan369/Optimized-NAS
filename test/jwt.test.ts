import { signToken, verifyToken, IJwtPayload } from "@/utils/jwt.utils";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";

// Mock process.env.JWT_SECRET
process.env.JWT_SECRET = "test_secret";

describe("JWT Utilities", () => {
  const mockPayload: IJwtPayload = {
    _id: new Types.ObjectId("60c728b79f1b2c001f8e4e1a"),
    username: "testuser",
  };

  describe("signToken", () => {
    it("should sign a token with the given payload and return a string", () => {
      const token = signToken(mockPayload);
      expect(typeof token).toBe("string");
      expect(token).not.toBeNull();
      expect(token.length).toBeGreaterThan(0);
    });

    it("should sign a token that can be successfully verified", () => {
      const token = signToken(mockPayload);
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as IJwtPayload;
      expect(decoded._id.toString()).toBe(mockPayload._id.toString());
      expect(decoded.username).toBe(mockPayload.username);
    });
  });

  describe("verifyToken", () => {
    it("should verify a valid token and return the decoded payload", () => {
      const token = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: "1d",
      });
      const decoded = verifyToken(token) as IJwtPayload;
      expect(decoded._id.toString()).toBe(mockPayload._id.toString());
      expect(decoded.username).toBe(mockPayload.username);
    });

    it("should throw an error for an invalid token", () => {
      const invalidToken = "invalid.jwt.token";
      expect(() => verifyToken(invalidToken)).toThrow();
    });

    it("should throw an error for a token with an incorrect secret", () => {
      const wrongSecret = "wrong_secret";
      const token = jwt.sign(mockPayload, wrongSecret, { expiresIn: "1d" });
      expect(() => verifyToken(token)).toThrow();
    });

    it("should throw an error for an expired token", () => {
      const expiredToken = jwt.sign(mockPayload, process.env.JWT_SECRET!, {
        expiresIn: "0s",
      });
      // Wait for a short moment to ensure the token expires
      return new Promise((resolve) =>
        setTimeout(() => {
          expect(() => verifyToken(expiredToken)).toThrow();
          resolve(null);
        }, 100),
      );
    });
  });
});
