# 扫雷游戏

一个简单的扫雷游戏，支持自由调节游戏界面大小和雷数。

## 项目结构

```
Minesweeper-Game/
├── css/                   # 游戏样式文件
│   └── style.css
├── html/                  # 游戏主页面
│   └── index.html
├── js/                    # 游戏核心逻辑
│   └── script.js          
├── app.py                 # 服务器启动脚本
├── requirements.txt       # 项目依赖文件
├── info/                  # README.md图片内容
│   └── ...                
└── README.md              # 项目说明文档
```

## 如何运行
### 直接运行(不推荐)
- 直接在浏览器中打开 `html/index.html` 文件

### 使用服务器运行
- 使用 Python 运行服务器脚本：

1. 安装依赖
```bash
pip install -r requirements.txt
```
2. 运行服务器
```bash
python app.py
```
3. 然后在浏览器中访问 `http://localhost:15000`

## 游戏界面呈现
### 游戏界面
- 需要点击“开始游戏”按钮才能开始游戏
- 计时器在点击第一个格子后开始计时
  - 第一个点击的格子已经被设置不能是雷

<img src="info/游戏界面.png" alt="游戏界面" style="display: block; margin: 0 auto;"/>
