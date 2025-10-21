// 知识数据结构
class KnowledgeManager {
    constructor() {
        this.knowledges = this.loadFromLocalStorage();
        this.currentId = this.getCurrentId();
        this.init();
    }

    init() {
        this.render();
        this.bindEvents();
        this.initTooltips();
    }

    // 初始化提示信息
    initTooltips() {
        // 可以在这里添加提示信息功能
    }

    // 从本地存储加载数据
    loadFromLocalStorage() {
        const data = localStorage.getItem('frontendKnowledges');
        return data ? JSON.parse(data) : [];
    }

    // 保存到本地存储
    saveToLocalStorage() {
        localStorage.setItem('frontendKnowledges', JSON.stringify(this.knowledges));
    }

    // 获取当前最大ID
    getCurrentId() {
        if (this.knowledges.length === 0) return 1;
        return Math.max(...this.knowledges.map(k => k.id)) + 1;
    }

    // 添加知识
    addKnowledge(knowledge) {
        knowledge.id = this.currentId++;
        knowledge.createdAt = new Date().toISOString();
        knowledge.updatedAt = knowledge.createdAt;
        this.knowledges.push(knowledge);
        this.saveToLocalStorage();
        this.render();
        this.showNotification('知识添加成功！', 'success');
        return knowledge;
    }

    // 更新知识
    updateKnowledge(id, updatedKnowledge) {
        const index = this.knowledges.findIndex(k => k.id === id);
        if (index !== -1) {
            updatedKnowledge.updatedAt = new Date().toISOString();
            this.knowledges[index] = { ...this.knowledges[index], ...updatedKnowledge };
            this.saveToLocalStorage();
            this.render();
            this.showNotification('知识更新成功！', 'success');
            return this.knowledges[index];
        }
        return null;
    }

    // 删除知识
    deleteKnowledge(id) {
        if (confirm('确定要删除这个知识吗？此操作不可恢复！')) {
            this.knowledges = this.knowledges.filter(k => k.id !== id);
            this.saveToLocalStorage();
            this.render();
            this.showNotification('知识删除成功！', 'success');
        }
    }

    // 获取所有知识
    getAllKnowledges() {
        return [...this.knowledges];
    }

    // 根据ID获取知识
    getKnowledgeById(id) {
        return this.knowledges.find(k => k.id === id);
    }

    // 搜索知识
    searchKnowledges(keyword, category = '', tag = '') {
        return this.knowledges.filter(k => {
            const matchesKeyword = !keyword || 
                k.title.toLowerCase().includes(keyword.toLowerCase()) || 
                k.content.toLowerCase().includes(keyword.toLowerCase()) ||
                (k.tags && k.tags.some(t => t.toLowerCase().includes(keyword.toLowerCase())));
            
            const matchesCategory = !category || k.category === category;
            
            const matchesTag = !tag || (k.tags && k.tags.includes(tag));
            
            return matchesKeyword && matchesCategory && matchesTag;
        });
    }

    // 获取所有标签
    getAllTags() {
        const tags = new Set();
        this.knowledges.forEach(k => {
            if (k.tags) {
                k.tags.forEach(tag => tags.add(tag));
            }
        });
        return Array.from(tags).sort();
    }

    // 显示通知
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // 添加样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            backgroundColor: type === 'success' ? '#48bb78' : 
                           type === 'error' ? '#f56565' : '#4299e1'
        });
        
        // 添加到页面
        document.body.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // 3秒后自动移除
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // 渲染知识列表
    render(keyword = '', category = '', tag = '') {
        const knowledges = this.searchKnowledges(keyword, category, tag);
        const listElement = document.getElementById('knowledge-list');
        
        if (knowledges.length === 0) {
            listElement.innerHTML = `
                <div class="no-data">
                    <div class="no-data-icon">📚</div>
                    <h3>暂无数据</h3>
                    <p>点击"添加知识"按钮创建您的第一条知识记录</p>
                </div>
            `;
            this.updateTagFilter();
            return;
        }

        listElement.innerHTML = knowledges.map(k => this.renderKnowledgeCard(k)).join('');
        
        // 绑定卡片事件
        this.bindCardEvents();
        
        // 更新标签筛选器
        this.updateTagFilter();
    }

    // 渲染单个知识卡片
    renderKnowledgeCard(knowledge) {
        const createdAt = new Date(knowledge.createdAt).toLocaleString();
        const updatedAt = new Date(knowledge.updatedAt).toLocaleString();
        
        return `
            <div class="knowledge-card" data-id="${knowledge.id}">
                <h3>${this.escapeHtml(knowledge.title)}</h3>
                <span class="category">${this.escapeHtml(knowledge.category)}</span>
                <div class="tags">
                    ${(knowledge.tags || []).map(tag => `<span class="tag" data-tag="${this.escapeHtml(tag)}">${this.escapeHtml(tag)}</span>`).join('')}
                </div>
                <div class="content">${this.escapeHtml(knowledge.content.substring(0, 120))}${knowledge.content.length > 120 ? '...' : ''}</div>
                <div class="meta">
                    <span>创建: ${createdAt}</span>
                    <span>更新: ${updatedAt}</span>
                </div>
                <div class="actions">
                    <button class="btn edit-btn" data-id="${knowledge.id}">编辑</button>
                    <button class="btn delete-btn" data-id="${knowledge.id}">删除</button>
                </div>
            </div>
        `;
    }

    // 转义HTML特殊字符
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    // 绑定事件
    bindEvents() {
        // 添加按钮
        document.getElementById('add-btn').addEventListener('click', () => {
            this.openModal();
        });

        // 移动端导航栏切换
        const mobileMenu = document.getElementById('mobile-menu');
        const navMenu = document.querySelector('.nav-menu');
        
        if (mobileMenu && navMenu) {
            mobileMenu.addEventListener('click', () => {
                mobileMenu.classList.toggle('is-active');
                navMenu.classList.toggle('active');
            });
        }

        // 搜索按钮
        document.getElementById('search-btn').addEventListener('click', () => {
            const keyword = document.getElementById('search-input').value;
            const category = document.getElementById('category-filter').value;
            const tag = document.getElementById('tag-filter').value;
            this.render(keyword, category, tag);
        });

        // 搜索输入框回车事件
        document.getElementById('search-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('search-btn').click();
            }
        });

        // 分类筛选
        document.getElementById('category-filter').addEventListener('change', () => {
            const keyword = document.getElementById('search-input').value;
            const category = document.getElementById('category-filter').value;
            const tag = document.getElementById('tag-filter').value;
            this.render(keyword, category, tag);
        });

        // 标签筛选
        document.getElementById('tag-filter').addEventListener('change', () => {
            const keyword = document.getElementById('search-input').value;
            const category = document.getElementById('category-filter').value;
            const tag = document.getElementById('tag-filter').value;
            this.render(keyword, category, tag);
        });

        // 标签点击事件（用于快速筛选）
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('tag')) {
                const tag = e.target.getAttribute('data-tag');
                if (tag) {
                    document.getElementById('tag-filter').value = tag;
                    const keyword = document.getElementById('search-input').value;
                    const category = document.getElementById('category-filter').value;
                    this.render(keyword, category, tag);
                }
            }
        });

        // 表单提交
        document.getElementById('knowledge-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveKnowledge();
        });

        // 取消按钮
        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.closeModal();
        });

        // 模态框关闭
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('knowledge-modal');
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // ESC键关闭模态框
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('knowledge-modal');
                if (modal.style.display === 'block') {
                    this.closeModal();
                }
            }
        });
    }

    // 绑定卡片事件
    bindCardEvents() {
        // 编辑按钮
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.getAttribute('data-id'));
                this.openModal(id);
            });
        });

        // 删除按钮
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.getAttribute('data-id'));
                this.deleteKnowledge(id);
            });
        });

        // 卡片点击查看详情（可选）
        document.querySelectorAll('.knowledge-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('btn') && !e.target.classList.contains('tag')) {
                    const id = parseInt(card.getAttribute('data-id'));
                    this.showKnowledgeDetail(id);
                }
            });
        });
    }

    // 显示知识详情
    showKnowledgeDetail(id) {
        const knowledge = this.getKnowledgeById(id);
        if (knowledge) {
            // 创建详情模态框
            const detailModal = document.createElement('div');
            detailModal.className = 'modal';
            detailModal.id = 'detail-modal';
            
            const createdAt = new Date(knowledge.createdAt).toLocaleString();
            const updatedAt = new Date(knowledge.updatedAt).toLocaleString();
            
            detailModal.innerHTML = `
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <h2>${this.escapeHtml(knowledge.title)}</h2>
                    <div class="detail-meta">
                        <span class="category">${this.escapeHtml(knowledge.category)}</span>
                        <div class="tags">
                            ${(knowledge.tags || []).map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                        </div>
                    </div>
                    <div class="detail-content">
                        <pre>${this.escapeHtml(knowledge.content)}</pre>
                    </div>
                    <div class="detail-info">
                        <p><strong>创建时间:</strong> ${createdAt}</p>
                        <p><strong>更新时间:</strong> ${updatedAt}</p>
                    </div>
                    <div class="form-actions">
                        <button class="btn edit-btn" data-id="${knowledge.id}">编辑</button>
                        <button class="btn delete-btn" data-id="${knowledge.id}">删除</button>
                        <button class="btn" id="close-detail">关闭</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(detailModal);
            
            // 绑定事件
            detailModal.querySelector('.close').addEventListener('click', () => {
                document.body.removeChild(detailModal);
            });
            
            detailModal.querySelector('#close-detail').addEventListener('click', () => {
                document.body.removeChild(detailModal);
            });
            
            detailModal.querySelector('.edit-btn').addEventListener('click', (e) => {
                document.body.removeChild(detailModal);
                this.openModal(id);
            });
            
            detailModal.querySelector('.delete-btn').addEventListener('click', (e) => {
                document.body.removeChild(detailModal);
                this.deleteKnowledge(id);
            });
            
            // 点击外部关闭
            detailModal.addEventListener('click', (e) => {
                if (e.target === detailModal) {
                    document.body.removeChild(detailModal);
                }
            });
            
            // 显示模态框
            detailModal.style.display = 'block';
        }
    }

    // 打开模态框
    openModal(id = null) {
        const modal = document.getElementById('knowledge-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('knowledge-form');
        
        // 清空表单
        form.reset();
        document.getElementById('knowledge-id').value = '';
        
        if (id) {
            // 编辑模式
            title.textContent = '编辑知识';
            const knowledge = this.getKnowledgeById(id);
            if (knowledge) {
                document.getElementById('knowledge-id').value = knowledge.id;
                document.getElementById('title').value = knowledge.title;
                document.getElementById('category').value = knowledge.category;
                document.getElementById('tags').value = (knowledge.tags || []).join(', ');
                document.getElementById('content').value = knowledge.content;
            }
        } else {
            // 添加模式
            title.textContent = '添加知识';
        }
        
        modal.style.display = 'block';
        
        // 聚焦到标题输入框
        document.getElementById('title').focus();
    }

    // 关闭模态框
    closeModal() {
        const modal = document.getElementById('knowledge-modal');
        modal.style.display = 'none';
    }

    // 保存知识
    saveKnowledge() {
        const id = document.getElementById('knowledge-id').value;
        const title = document.getElementById('title').value;
        const category = document.getElementById('category').value;
        const tags = document.getElementById('tags').value.split(',').map(t => t.trim()).filter(t => t);
        const content = document.getElementById('content').value;
        
        if (!title || !category || !content) {
            this.showNotification('请填写所有必填字段', 'error');
            return;
        }
        
        const knowledge = { title, category, tags, content };
        
        if (id) {
            // 更新
            this.updateKnowledge(parseInt(id), knowledge);
        } else {
            // 添加
            this.addKnowledge(knowledge);
        }
        
        this.closeModal();
    }

    // 更新标签筛选器
    updateTagFilter() {
        const tags = this.getAllTags();
        const tagFilter = document.getElementById('tag-filter');
        
        // 保存当前选中的值
        const currentValue = tagFilter.value;
        
        // 清空选项（保留第一个）
        tagFilter.innerHTML = '<option value="">所有标签</option>';
        
        // 添加标签选项
        tags.forEach(tag => {
            const option = document.createElement('option');
            option.value = tag;
            option.textContent = tag;
            tagFilter.appendChild(option);
        });
        
        // 恢复选中的值（如果该标签仍然存在）
        if (tags.includes(currentValue)) {
            tagFilter.value = currentValue;
        }
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const knowledgeManager = new KnowledgeManager();
    
    // 每次渲染后更新标签筛选器
    const originalRender = knowledgeManager.render.bind(knowledgeManager);
    knowledgeManager.render = function(keyword, category, tag) {
        originalRender(keyword, category, tag);
        this.updateTagFilter();
    };
    
    // 初始渲染时也更新标签筛选器
    knowledgeManager.updateTagFilter();
});