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

  deleteFileInStorage(filePath: string, username: string) {
    return fs.unlinkSync(path.join(this.rootStoragePath, username, filePath));
  }

  deleteDirectory(dirPath: string, username: string) {
    return fs.rmSync(path.join(this.rootStoragePath, username, dirPath), {
      force: true,
      recursive: true,
    });
  }

  deleteRootDirectory(username: string) {
    return fs.rmdirSync(path.join(this.rootStoragePath, username));
  }
}
