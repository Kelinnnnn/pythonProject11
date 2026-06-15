import subprocess
import sys
import os


def main():
    print("智能客服Agent系统启动脚本")
    print("=" * 50)
    
    print("\n1. 检查Python环境...")
    if sys.version_info < (3, 8):
        print("错误：需要Python 3.8或更高版本")
        sys.exit(1)
    print(f"   Python版本: {sys.version}")
    
    print("\n2. 安装依赖...")
    try:
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], check=True)
        print("   依赖安装成功")
    except subprocess.CalledProcessError as e:
        print(f"   依赖安装失败: {e}")
        sys.exit(1)
    
    print("\n3. 创建数据目录...")
    os.makedirs("./data/chroma", exist_ok=True)
    print("   数据目录创建成功")
    
    print("\n4. 启动FastAPI服务...")
    print("   服务将在 http://localhost:8000 启动")
    print("   Swagger文档: http://localhost:8000/docs")
    print("   按 Ctrl+C 停止服务")
    print("=" * 50 + "\n")
    
    subprocess.run([sys.executable, "-m", "uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"])


if __name__ == "__main__":
    main()