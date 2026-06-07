import mongoose, { ClientSession } from "mongoose";

type MtxHandler<T> = (session: ClientSession) => Promise<T> | T;

export default async function mTxHandler<T>(fn: MtxHandler<T>) {
  const session = await mongoose.startSession();
  try {
    let value!: T;
    await session.withTransaction(async () => {
      value = await fn(session);
    });
    return value;
  } finally {
    await session.endSession();
  }
}
