@echo off
call "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" >nul
set CUDA_HOME=C:\Program Files\NVIDIA GPU Computing Toolkit\CUDA\v12.8
set CUDA_PATH=%CUDA_HOME%
set PATH=%CUDA_HOME%\bin;%PATH%
set TORCH_CUDA_ARCH_LIST=12.0
set DISTUTILS_USE_SDK=1
set MAX_JOBS=6
set PY=%~dp0.venv\Scripts\python.exe
echo == custom_rasterizer
cd /d "%~dp0Hunyuan3D-2\hy3dgen\texgen\custom_rasterizer"
"%PY%" -m pip install setuptools wheel -q
"%PY%" setup.py install || exit /b 1
echo == differentiable_renderer
cd /d "%~dp0Hunyuan3D-2\hy3dgen\texgen\differentiable_renderer"
"%PY%" setup.py install || exit /b 2
echo BUILD-OK
