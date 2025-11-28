// 详情页脚本：在 DOMContentLoaded 中运行，保证元素存在并容错
document.addEventListener('DOMContentLoaded', () => {
    const FAVORITES_KEY = 'lm_favorites';
    function loadFavorites() { try { const raw = localStorage.getItem(FAVORITES_KEY); return raw ? JSON.parse(raw) : []; } catch (e) { return []; } }
    function saveFavorites(list) { try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(list)); } catch (e) { } }
    function isFavorited(id) { return loadFavorites().includes(String(id)); }
    function toggleFavorite(id, button) {
        const list = loadFavorites().map(String);
        const sid = String(id);
        const idx = list.indexOf(sid);
        if (idx === -1) list.push(sid); else list.splice(idx, 1);
        saveFavorites(list);
        if (button) {
            const icon = button.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-heart', idx === -1);
                icon.classList.toggle('fa-heart-o', idx !== -1);
            }
        }
    }

    function getRecipeId() {
        try { const urlParams = new URLSearchParams(window.location.search); return urlParams.get('id'); } catch (e) { return null; }
    }

    // 从 data/recipes.json 加载详情
    function loadRecipeDetail() {
        const recipeId = getRecipeId();
        if (!recipeId) { alert('未指定食谱ID'); window.location.href = 'index.html'; return; }
        fetch('data/recipes.json').then(r => r.json()).then(list => {
            const recipe = list.find(item => String(item.id) === String(recipeId));
            if (!recipe) { alert('未找到该食谱'); window.location.href = 'index.html'; return; }

            const el = id => document.getElementById(id);
            if (el('recipeName')) el('recipeName').textContent = recipe.name;
            if (el('recipeImg')) { el('recipeImg').src = recipe.img; el('recipeImg').onerror = function () { this.src = 'images/placeholder.svg'; } }
            if (el('recipeTime')) el('recipeTime').textContent = recipe.time;
            if (el('recipeCalorie')) el('recipeCalorie').textContent = recipe.calorie + '大卡';
            if (el('recipeDifficulty')) el('recipeDifficulty').textContent = recipe.difficulty;
            if (el('recipeScene')) el('recipeScene').textContent = recipe.scene;

            const ingredientList = el('ingredientList');
            if (ingredientList) {
                ingredientList.innerHTML = '';
                recipe.ingredients.forEach(ingredient => {
                    const li = document.createElement('li');
                    li.className = 'list-group-item';
                    li.innerHTML = `<i class="fa fa-check-circle text-green mr-2" aria-hidden="true"></i>${ingredient}`;
                    ingredientList.appendChild(li);
                });
            }

            const stepList = el('stepList');
            if (stepList) {
                stepList.innerHTML = '';
                recipe.steps.forEach((step, index) => {
                    const stepDiv = document.createElement('div');
                    stepDiv.className = 'mb-4 pb-4 border-bottom';
                    stepDiv.innerHTML = `
                        <div class="d-flex">
                            <span class="bg-green text-white rounded-circle d-flex align-items-center justify-content-center me-3" style="width:32px;height:32px;">${index + 1}</span>
                            <p class="align-self-center mb-0">${step}</p>
                        </div>
                    `;
                    stepList.appendChild(stepDiv);
                });
            }

            const likeBtn = document.getElementById('detailLikeBtn');
            if (likeBtn) {
                // ensure icon
                let icon = likeBtn.querySelector('i');
                if (!icon) { likeBtn.innerHTML = '<i class="fa fa-heart-o"></i> 收藏食谱'; icon = likeBtn.querySelector('i'); }
                const fav = isFavorited(recipe.id);
                icon.classList.toggle('fa-heart', fav);
                icon.classList.toggle('fa-heart-o', !fav);
                likeBtn.addEventListener('click', function () { toggleFavorite(recipe.id, likeBtn); });
            }
        }).catch(err => { console.error('加载详情失败', err); alert('加载详情失败'); });
    }

    loadRecipeDetail();
});