# SuperHotSwap：IDEA 零配置热更新插件 V2.X

![SuperHotSwap](images/image_1797219166_003.webp)

SuperHotSwap 是一款 IDEA 热更新插件，目标是减少操作步骤，提供零配置的可视化更新体验。本文介绍 V2.X 的功能和使用方式。

## 开发环境

- JDK 1.8
- IDEA 2021.3
- Gradle 8.7

## 支持功能

| 功能 | 说明 |
| --- | --- |
| MyBatis XML 热更新 | 支持 select、insert、delete、update、resultMap、parameterMap、sql、cache 等内容 |
| Class 热更新 | 原生支持修改方法体；修改字段、方法、类以及 Lombok 注解等增强功能需要安装 DCEVM 补丁 |
| Spring 热更新 | 支持 Bean 注册、销毁和动态更新 RequestMapping |
| 远程热更新 | 开发中 |

## 使用流程

### 1. 安装插件

在 IDEA 插件市场搜索并安装 SuperHotSwap。

![IDEA 插件市场中的 SuperHotSwap](images/image_1797219166_007.png)

### 2. 启动项目

安装后重启 IDEA，再启动项目。控制台输出 Banner 表示插件安装成功。

![项目启动后的 Banner](images/image_1797219166_009.png)

### 3. 更新 Mapper XML

在 Mapper XML 文件中点击 `File Hot Swap`，执行热更新。正常输出如下：

![Mapper XML 热更新输出](images/image_1797219166_010.png)

### 4. 更新 Java 代码

默认支持方法体内的代码修改；修改方法、字段等内容需要安装补丁，方法见下文。

![Java 热更新演示](images/image_1797219166_016.gif)

### 5. 更新 Spring 组件

支持动态创建、编辑和删除接口。[微信公众号原文](https://mp.weixin.qq.com/s/QPviEak1uvmJlDcB4I-3ZQ)中有视频演示。

### 6. 更新 JAR 文件

支持对 `.class` 文件和 JAR 包内源码文件进行热更新。

![JAR 文件热更新](images/image_1797219166_013.png)

### 7. 批量热更新

支持在 IDEA Project 窗口和 Git 修改记录窗口中选择目录或文件，进行批量热更新。[微信公众号原文](https://mp.weixin.qq.com/s/QPviEak1uvmJlDcB4I-3ZQ)中有视频演示。

![批量热更新](images/image_1797219166_012.png)

## 安装热更新补丁

原生类热更新存在以下限制：

- 新旧类的父类必须相同。
- 实现的接口数量和接口必须相同。
- 类的访问修饰符必须一致。
- 字段数量和字段名必须一致。
- 新增或删除的方法必须使用 private static 或 final 修饰。
- 可以修改方法体。

如需突破这些限制，可安装对应 JDK 版本的 [DCEVM 补丁](https://github.com/dcevm/dcevm)。下载对应版本后按其说明安装。

![下载 DCEVM 补丁](images/image_1797219166_011.png)

安装后查看 Java 版本，成功输出示例如下：

![安装后查看 Java 版本](images/image_1797219166_014.png)

## 实现原理

可以阅读[往期实现原理文章](https://mp.weixin.qq.com/s?__biz=MzkyMTQ3NjIwOQ==&mid=2247483867&idx=1&sn=1fc68ee875a18b180ac55363b2825f76&scene=21#wechat_redirect)了解更多。

## 项目与联系

提供有偿支持，联系方式如下：

- [GitHub：SuperHotSwap](https://github.com/songbiaoself/SuperHotSwap)
- [Gitee：super-hot-swap](https://gitee.com/song_biao/super-hot-swap)
- 邮箱：[646997146@qq.com](mailto:646997146@qq.com)
- 公众号：CodeRevolt
