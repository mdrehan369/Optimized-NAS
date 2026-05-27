import fs from "fs";
import path from "path";

export class FsManager {
  private rootStoragePath = path.join(process.cwd(), "storage");
  createDir(dirPath: string, username: string) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(path.join(this.rootStoragePath, username, dirPath), {
        recursive: true,
      });
    }
  }

  checkFileExist(dir: string, fileName: string, username: string) {
    if (fs.existsSync(path.join(this.rootStoragePath, username, dir, fileName)))
      return true;
    return false;
  }

  getPath(dir: string, fileName: string, username: string) {
    return path.join(this.rootStoragePath, username, dir, fileName);
  }

  deleteFile(path: string) {
    return fs.unlinkSync(path);
  }
}
