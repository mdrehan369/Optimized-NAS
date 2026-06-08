import fs from "fs";
import path from "path";

export class FsManager {
  env = process.env.NODE_ENV || "development";
  private rootStoragePath = path.join(
    process.cwd(),
    this.env == "test" ? "tmp/storage" : "storage",
  );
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

  deleteWholeFileSystem() {
    return this.emptyDirectory(this.rootStoragePath);
  }

  emptyDirectory(dirPath: string) {
    try {
      const entries = fs.readdirSync(dirPath);
      entries.map((entry) => {
        const fullPath = path.join(dirPath, entry);
        fs.rmSync(fullPath, { recursive: true, force: true });
      });

      console.log(`Successfully emptied: ${dirPath}`);
    } catch (error: any) {
      console.error(`Error emptying directory: ${error.message}`);
    }
  }
}
