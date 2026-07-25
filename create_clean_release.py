import os
import shutil
import zipfile

def create_release():
    # Define source and destination directories
    base_dir = os.path.dirname(os.path.abspath(__file__))
    release_dir = os.path.join(base_dir, "plant_ai_vision_clean_release")
    zip_filename = os.path.join(base_dir, "plant_ai_vision_release.zip")
    
    print(f"Creating clean release directory at: {release_dir}")
    
    # 1. Clean up any existing release directory or zip
    if os.path.exists(release_dir):
        shutil.rmtree(release_dir)
    if os.path.exists(zip_filename):
        os.remove(zip_filename)
        
    os.makedirs(release_dir, exist_ok=True)
    
    # 2. List of root level files/directories to copy
    required_files = [
        "Dockerfile",
        "requirements.txt",
        "README.m",
        "hibiscus_cnn_model.pth",
        ".gitignore",
        ".dockerignore"
    ]
    
    required_folders = [
        "plant_ai_vision_webapp",
        "yolo_training"
    ]
    
    # 3. Copy required root files
    for file_name in required_files:
        src_path = os.path.join(base_dir, file_name)
        dst_path = os.path.join(release_dir, file_name)
        if os.path.exists(src_path):
            shutil.copy2(src_path, dst_path)
            print(f"[File] Copied: {file_name}")
        else:
            print(f"[Warning] Required file {file_name} not found, skipping.")
            
    # 4. Copy required folders (excluding caches, python virtualenvs, etc.)
    for folder_name in required_folders:
        src_path = os.path.join(base_dir, folder_name)
        dst_path = os.path.join(release_dir, folder_name)
        
        if os.path.exists(src_path):
            def ignore_patterns(path, names):
                ignored = []
                for name in names:
                    if name == "__pycache__" or name.endswith(".pyc"):
                        ignored.append(name)
                return ignored
                
            shutil.copytree(src_path, dst_path, ignore=ignore_patterns)
            print(f"[Folder] Copied: {folder_name}/")
        else:
            print(f"[Warning] Required folder {folder_name} not found, skipping.")
            
    # 5. Create a ZIP archive of the clean folder
    print(f"\nCompressing folder into: {zip_filename}")
    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        for root, dirs, files in os.walk(release_dir):
            for file in files:
                file_path = os.path.join(root, file)
                # Calculate relative path to store in zip
                rel_path = os.path.relpath(file_path, release_dir)
                zip_file.write(file_path, rel_path)
                
    print("\n[Success] Created clean release package!")
    print(f"Clean Folder Path: {release_dir}")
    print(f"Zip Package Path: {zip_filename}")

if __name__ == "__main__":
    create_release()
