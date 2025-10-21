// 添加一些示例数据
document.addEventListener('DOMContentLoaded', () => {
    // 检查是否已经有数据
    if (!localStorage.getItem('frontendKnowledges')) {
        const sampleKnowledges = [
            {
                id: 1,
                title: 'HTML语义化标签',
                category: 'HTML',
                tags: ['语义化', 'SEO', '可访问性'],
                content: 'HTML语义化标签是HTML5中引入的重要概念，它使得网页结构更加清晰，有利于SEO和可访问性。常用的语义化标签包括<header>、<nav>、<main>、<article>、<section>、<aside>、<footer>等。',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 2,
                title: 'CSS Flexbox布局',
                category: 'CSS',
                tags: ['布局', '响应式', 'Flexbox'],
                content: 'Flexbox是CSS3中的一种布局方式，它提供了一种更加有效的方式来对容器中的条目进行排列、对齐和分配空间。通过设置display: flex，可以将容器定义为Flex容器，其子元素自动成为Flex项目。',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 3,
                title: 'JavaScript闭包',
                category: 'JavaScript',
                tags: ['闭包', '作用域', '函数'],
                content: '闭包是指有权访问另一个函数作用域中变量的函数，即使在外部函数返回后仍然可以访问其变量。闭包的常见用途包括数据私有化、模块模式和回调函数等。',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 4,
                title: 'React Hooks',
                category: '框架',
                tags: ['React', 'Hooks', '函数组件'],
                content: 'React Hooks是React 16.8引入的新特性，它允许在不编写class的情况下使用state以及其他的React特性。常用的Hooks包括useState、useEffect、useContext、useReducer等。',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 5,
                title: 'Webpack基础配置',
                category: '工具',
                tags: ['构建工具', '模块打包', '配置'],
                content: 'Webpack是一个现代JavaScript应用程序的静态模块打包器。它会递归地构建一个依赖关系图，其中包含应用程序需要的每个模块，然后将所有这些模块打包成一个或多个bundle。',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
        
        localStorage.setItem('frontendKnowledges', JSON.stringify(sampleKnowledges));
    }
});