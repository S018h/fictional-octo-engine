// 全局：导航栏滚动样式（滚动超过50px时加阴影），容错判断nav存在
window.addEventListener('scroll', function () {
    const nav = document.getElementById('mainNav');
    if (!nav) return;
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// 主逻辑：数据从 data/recipes.json 加载，支持收藏持久化和图片占位
document.addEventListener('DOMContentLoaded', () => {
    const FAVORITES_KEY = 'lm_favorites';

    function loadFavorites() {
        try {
            const raw = localStorage.getItem(FAVORITES_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) { return []; }
    }
    function saveFavorites(list) {
        try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(list)); } catch (e) { }
    }
    function isFavorited(id) {
        return loadFavorites().includes(String(id));
    }
    function toggleFavorite(id, button) {
        const list = loadFavorites().map(String);
        const sid = String(id);
        const idx = list.indexOf(sid);
        if (idx === -1) list.push(sid); else list.splice(idx, 1);
        saveFavorites(list);
        // update UI
        if (button) {
            const icon = button.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-heart', idx === -1);
                icon.classList.toggle('fa-heart-o', idx !== -1);
                icon.style.color = idx === -1 ? '#dc3545' : '';
            }
        }
    }

    function bindLikeButtons(root = document) {
        const buttons = root.querySelectorAll('.btn-like');
        buttons.forEach(button => {
            if (button.dataset.bound === '1') return;
            button.dataset.bound = '1';
            const id = button.dataset.id;
            const icon = button.querySelector('i');
            if (icon) {
                const fav = isFavorited(id);
                icon.classList.toggle('fa-heart', fav);
                icon.classList.toggle('fa-heart-o', !fav);
                icon.style.color = fav ? '#dc3545' : '';
            }
            button.addEventListener('click', function () {
                toggleFavorite(id, this);
            });
        });
    }

    // 筛选相关 DOM
    const sceneSelect = document.getElementById('filter-scene');
    const ingredientSelect = document.getElementById('filter-ingredient');
    const calorieSelect = document.getElementById('filter-calorie');
    const difficultySelect = document.getElementById('filter-difficulty');
    const resultContainer = document.getElementById('filter-result');

    // 只有在筛选区存在时才加载数据
    if (sceneSelect && ingredientSelect && calorieSelect && difficultySelect && resultContainer) {
        let allRecipes = [];
        // fetch 数据
        fetch('data/recipes.json').then(r => r.json()).then(data => {
            allRecipes = data;
            [sceneSelect, ingredientSelect, calorieSelect, difficultySelect].forEach(select => {
                select.addEventListener('change', filterRecipes);
            });
            filterRecipes();
        }).catch(err => {
            console.error('加载食谱数据失败', err);
            resultContainer.innerHTML = '<div class="col-12 text-center text-gray py-5">加载数据失败</div>';
        });

        function filterRecipes() {
            const scene = sceneSelect.value;
            const ingredient = ingredientSelect.value;
            const calorie = calorieSelect.value;
            const difficulty = difficultySelect.value;

            const filteredRecipes = allRecipes.filter(recipe => {
                const sceneMatch = scene ? recipe.scene === scene : true;
                const ingredientMatch = ingredient ? recipe.ingredient === ingredient : true;
                const calorieMatch = !calorie || (
                    (calorie === '200' && recipe.calorie < 200) ||
                    (calorie === '300' && recipe.calorie >= 200 && recipe.calorie <= 300) ||
                    (calorie === '400' && recipe.calorie > 300 && recipe.calorie <= 400) ||
                    (calorie === '500' && recipe.calorie > 400)
                );
                const difficultyMatch = difficulty ? recipe.difficulty === difficulty : true;
                return sceneMatch && ingredientMatch && calorieMatch && difficultyMatch;
            });
            renderRecipes(filteredRecipes);
        }

        function renderRecipes(recipes) {
            if (recipes.length === 0) {
                resultContainer.innerHTML = '<div class="col-12 text-center text-gray">暂无符合条件的食谱</div>';
                return;
            }
            let html = '';
            recipes.forEach(recipe => {
                html += `
      <div class="col-md-3">
        <div class="card h-100 shadow rounded-8 overflow-hidden">
          <img src="${recipe.img}" onerror="this.src='images/placeholder.svg'" class="card-img-top" alt="${recipe.name}">
          <div class="card-body">
            <h5 class="card-title fw-bold">${recipe.name}</h5>
            <div class="d-flex justify-content-between text-sm text-gray">
              <span><i class="fa fa-clock-o mr-1"></i>${recipe.time}</span>
              <span><i class="fa fa-fire mr-1"></i>${recipe.calorie}大卡</span>
            </div>
          </div>
          <div class="card-footer bg-transparent d-flex justify-content-between">
            <a href="recipe.html?id=${recipe.id}" class="text-green fw-medium">查看详情</a>
            <button class="btn-like text-gray" data-id="${recipe.id}">
              <i class="fa fa-heart-o"></i>
            </button>
          </div>
        </div>
      </div>
    `;
            });
            resultContainer.innerHTML = html;
            bindLikeButtons(resultContainer);
        }
    }

    // 绑定页面上已存在或初始渲染的收藏按钮
    bindLikeButtons();
});