// popup.js
document.addEventListener('DOMContentLoaded', async () => {
    const colorGrid = document.getElementById('color-grid');
    const fontList = document.getElementById('font-list');
    const loading = document.getElementById('loading');
    const container = document.getElementById('data-container');
    const toast = document.getElementById('toast');

    // --- Affiliate Random Rotation Logic ---
    const affiliateLinks = [
        {
            url: "https://px.a8.net/svt/ejp?a8mat=4B1LPL+CMV6YA+4DHQ+HXKQP",
            tag: "スクール", 
            textHtml: "未経験から1ヶ月でWebデザイナーへ。ママ専用スクール <strong>【Famm無料説明会】</strong>"
        },
        {
            url: "https://px.a8.net/svt/ejp?a8mat=4B1LPL+CONHRM+5QJK+5YRHE",
            tag: "WPテーマ", 
            textHtml: "SEO最適化・超高速表示。収益最大化をサポートする次世代テーマ <strong>【RE:DIVER】</strong>"
        },
        {
            url: "https://px.a8.net/svt/ejp?a8mat=4B1KXN+3X3R5E+50+5SG2LT",
            tag: "定番サーバー", 
            textHtml: "国内最速No.1！初期費用無料の高性能レンタルサーバー <strong>【ConoHa WING】</strong>"
        }
    ];

    const randomLink = affiliateLinks[Math.floor(Math.random() * affiliateLinks.length)];
    const ctaContainer = document.getElementById('affiliate-link');
    if (ctaContainer) {
        ctaContainer.href = randomLink.url;
        ctaContainer.querySelector('.cta-tag').textContent = randomLink.tag;
        ctaContainer.querySelector('.cta-text').innerHTML = randomLink.textHtml;
    }
    // ---------------------------------------

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('visible');
        setTimeout(() => toast.classList.remove('visible'), 2000);
    }

    function copyText(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Copied: ' + text);
        });
    }

    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
            loading.innerHTML = '<p style="font-size: 13px;">このページでは実行できません。</p>';
            return;
        }

        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
        }, () => {
            if (chrome.runtime.lastError) {
                loading.innerHTML = '<p style="font-size: 13px;">ページの再読み込みが必要です。</p>';
                return;
            }

            chrome.tabs.sendMessage(tab.id, { action: "extractDesign" }, (response) => {
                loading.style.display = 'none';
                container.style.display = 'block';

                if (!response) {
                     container.innerHTML = '<p style="padding: 20px; text-align: center; color: var(--text-secondary);">データを取得できませんでした。</p>';
                     return;
                }

                // Render colors
                if (response.colors.length > 0) {
                    colorGrid.innerHTML = '';
                    response.colors.forEach(hex => {
                        const div = document.createElement('div');
                        div.className = 'color-swatch-container';
                        div.title = 'クリップボードにコピー';
                        div.innerHTML = `
                            <div class="color-swatch" style="background-color: ${hex}"></div>
                            <div class="color-hex">${hex}</div>
                        `;
                        div.addEventListener('click', () => copyText(hex));
                        colorGrid.appendChild(div);
                    });
                } else {
                    colorGrid.innerHTML = '<p style="font-size:12px; color:var(--text-secondary); grid-column: span 4;">色が見つかりませんでした。</p>';
                }

                // Render fonts
                if (response.fonts.length > 0) {
                    fontList.innerHTML = '';
                    response.fonts.forEach(font => {
                        const div = document.createElement('div');
                        div.className = 'font-item';
                        div.innerHTML = `
                            <div class="font-name" style="font-family: '${font}', sans-serif;" title="${font}">${font}</div>
                            <div class="font-actions">
                                <button class="btn-copy">CSS</button>
                            </div>
                        `;
                        div.querySelector('.btn-copy').addEventListener('click', () => {
                            copyText(`font-family: '${font}', sans-serif;`);
                        });
                        div.querySelector('.font-name').addEventListener('click', () => {
                            copyText(font);
                        });
                        fontList.appendChild(div);
                    });
                } else {
                    fontList.innerHTML = '<p style="font-size:12px; color:var(--text-secondary);">フォントが見つかりませんでした。</p>';
                }
            });
        });
    } catch (e) {
        loading.innerHTML = '<p style="font-size: 13px;">エラーが発生しました。</p>';
    }
});
