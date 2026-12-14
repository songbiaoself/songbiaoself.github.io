# 我的第一款 IDEA 插件：SuperHotSwap

SuperHotSwap 是一款 IDEA 热更新插件。我希望它能减少操作步骤，通过可视化操作提供尽可能便捷、零配置的更新体验。

## 为什么开发它

开发时，每次修改 Mapper XML 都要重启项目，动辄几分钟，效率很低。已有的一些 Mapper XML 热更新方案需要引入 JAR，通过轮询文件修改事件触发更新，可能影响项目性能，也会让功能与项目耦合。

我从 2021 年开始学习热更新相关知识，之前一直在输入，这次终于有机会把所学变成一个实际项目。

## 整体架构

项目分为 Agent、RPC 和 Client 三个核心模块：

- **Client**：负责 IDEA 页面配置和功能扩展，在文件右键菜单中提供热更新操作。
- **Agent**：通过 Attach 方法加载到目标项目中，与 Client 交互并操作项目资源。
- **RPC**：负责 Client 与 Agent 之间的远程调用。Client 通过 JDK 反射和动态代理扫描 RPC 注解、生成代理类；通信采用 Socket 和对象序列化。Agent 加载后启动 Socket 监听，并通过 SPI 和反射完成双方交互。

![SuperHotSwap 整体架构](images/image_1797219151_001.webp)

## 开发环境

- JDK 1.8
- IDEA 2021.3
- Gradle 8.7

## 支持功能

| 功能 | 状态 | 说明 |
| --- | --- | --- |
| MyBatis XML 热更新 | 支持 | |
| Class 热更新 | 支持 | 当时仅支持方法体内的修改 |
| Spring 热更新 | 开发中 | |

以上是这篇初版介绍中的状态，后续功能请参考 [V2.X 介绍](/posts/superhotswap-v2/)。

## 使用流程

### 1. 安装插件

在 IDEA 中安装 ZIP 格式的插件。插件现已发布到插件市场。

![在 IDEA 中安装插件](images/image_1797219151_004.png)

### 2. 启动项目

安装成功后重启 IDEA，再启动项目。控制台输出 Banner 表示插件安装成功。

![项目启动后的 Banner](images/image_1797219151_003.png)

### 3. 更新 Mapper XML

在 Mapper XML 文件中点击 `File Hot Swap`，执行热更新。正常输出如下：

![Mapper XML 热更新输出](images/image_1797219151_002.webp)

### 4. 更新 Java 代码

IDEA 自动保存可能有延迟，执行热更新前记得手动保存文件。

![Java 热更新演示](images/image_1797219151_005.gif)

## 写在最后

项目还会继续迭代，也欢迎对开源和 IDEA 插件开发感兴趣的朋友一起参与。如果它对你有帮助，欢迎到 GitHub 点个 Star。

- [SuperHotSwap 项目地址](https://github.com/songbiaoself/SuperHotSwap)
- [项目使用的 RPC 框架 easy-rpc](https://github.com/songbiaoself/easy-rpc)
- [微信公众号原文](https://mp.weixin.qq.com/s/H5WEcjQJUktvUwAY0GXoYQ)
