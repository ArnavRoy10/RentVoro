/* RentVoro — dashboard shell
   Builds the left sidebar + top bar used on every signed-in page.
   The page itself keeps its own content; the old top navbar is hidden by app-theme.css. */
(function () {
    'use strict';
    if (window.__bbShell) return;
    window.__bbShell = true;

    var NAV = [
        { group: 'Main', items: [
            { label: 'Dashboard',    icon: 'fa-table-columns',   href: 'dashboard-enhanced.html' },
            { label: 'Browse',       icon: 'fa-magnifying-glass', href: 'browse.html' },
            { label: 'Add Item',     icon: 'fa-circle-plus',     href: 'lend.html' },
            { label: 'Cart',         icon: 'fa-cart-shopping',   href: 'cart.html', badge: 'cartBadge' }
        ]},
        { group: 'My activity', items: [
            { label: 'My Items',     icon: 'fa-boxes-stacked',   href: 'my-items.html' },
            { label: 'Borrowed',     icon: 'fa-hand-holding',    href: 'my-borrowed.html' },
            { label: 'Lent',         icon: 'fa-share-from-square', href: 'my-lent.html' },
            { label: 'Requests',     icon: 'fa-inbox',           href: 'requests.html' },
            { label: 'Messages',     icon: 'fa-comments',        href: 'messages.html', badge: 'messagesBadge' },
            { label: 'Transactions', icon: 'fa-receipt',         href: 'transactions.html' }
        ]},
        { group: 'Account', items: [
            { label: 'Disputes',     icon: 'fa-shield-halved',   href: 'disputes.html' },
            { label: 'Sync history', icon: 'fa-clock-rotate-left', href: 'sync-history.html' },
            { label: 'Profile',      icon: 'fa-user',            href: 'profile.html' },
            { label: 'Settings',     icon: 'fa-gear',            href: 'settings.html' }
        ]}
    ];

    /* related pages highlight their parent entry */
    var ALIAS = {
        'add-item.html': 'lend.html', 'item-details.html': 'browse.html', 'borrow-request.html': 'browse.html',
        'chat.html': 'messages.html', 'requests-management.html': 'requests.html',
        'multi-tab-settings.html': 'settings.html', 'checkout.html': 'cart.html'
    };

    var BRAND_MARK = '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 19a9 9 0 1 1 8 13" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><path d="M33 29a9 9 0 1 1-8-13" stroke="#fff" stroke-width="4.2" stroke-linecap="round" opacity="0.65"/><path d="M19 15l-4 4 4 4" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 33l4-4-4-4" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/></svg>';

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function currentPage() {
        var p = (window.location.pathname.split('/').pop() || 'index.html');
        return ALIAS[p] || p;
    }
    function userName() {
        return localStorage.getItem('username') || localStorage.getItem('userName') || 'Member';
    }

    function doLogout(e) {
        if (e) e.preventDefault();
        if (typeof window.logout === 'function') { try { window.logout(); return; } catch (err) { /* fall through */ } }
        ['token', 'authToken', 'username', 'email', 'isLoggedIn', '_bp'].forEach(function (k) { localStorage.removeItem(k); });
        window.location.href = 'index.html';
    }

    function build() {
        if (document.getElementById('bbSidebar')) return;
        var page = currentPage();

        /* the old navbar's badges move to the new sidebar so cart/message counters keep working */
        ['cartBadge', 'messagesBadge'].forEach(function (id) {
            var old = document.getElementById(id);
            if (old) old.id = id + 'Legacy';
        });

        /* ---------- sidebar ---------- */
        var side = document.createElement('aside');
        side.id = 'bbSidebar'; side.className = 'bb-sidebar'; side.setAttribute('aria-label', 'Main navigation');
        var html = '<a class="bb-brand" href="index.html"><span class="bb-brand-mark">' + BRAND_MARK + '</span><span>RentVoro</span></a><nav class="bb-nav">';
        NAV.forEach(function (g) {
            html += '<div class="bb-nav-group">' + esc(g.group) + '</div>';
            g.items.forEach(function (it) {
                html += '<a class="bb-nav-item' + (it.href === page ? ' active' : '') + '" href="' + it.href + '"' + (it.href === page ? ' aria-current="page"' : '') + '>' +
                    '<i class="fa-solid ' + it.icon + '"></i><span>' + esc(it.label) + '</span>' +
                    (it.badge ? '<span class="bb-badge" id="' + it.badge + '" hidden>0</span>' : '') + '</a>';
            });
        });
        html += '</nav><div class="bb-side-foot">' +
            '<a class="bb-nav-item" href="index.html"><i class="fa-solid fa-house"></i><span>Back to home</span></a>' +
            '<a class="bb-nav-item bb-logout" href="#" id="bbLogout"><i class="fa-solid fa-right-from-bracket"></i><span>Log out</span></a></div>';
        side.innerHTML = html;

        /* ---------- top bar ---------- */
        var name = userName();
        var top = document.createElement('header');
        top.id = 'bbTopbar'; top.className = 'bb-topbar';
        top.innerHTML =
            '<button type="button" class="bb-burger" id="bbBurger" aria-label="Open menu" aria-controls="bbSidebar" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>' +
            '<form class="bb-search" id="bbSearch" role="search" action="browse.html" method="get">' +
                '<i class="fa-solid fa-magnifying-glass"></i>' +
                '<input type="search" name="q" id="bbSearchInput" placeholder="Search items to borrow…" autocomplete="off" aria-label="Search items">' +
            '</form>' +
            '<div class="bb-top-actions">' +
                '<a class="bb-icon-btn" href="cart.html" aria-label="Cart" title="Cart"><i class="fa-solid fa-cart-shopping"></i><span class="bb-dot" id="bbCartDot" hidden></span></a>' +
                '<a class="bb-icon-btn" href="messages.html" aria-label="Messages" title="Messages"><i class="fa-regular fa-envelope"></i><span class="bb-dot" id="bbMsgDot" hidden></span></a>' +
                '<a class="bb-user" href="profile.html" title="Your profile"><span class="bb-avatar">' + esc(name.charAt(0).toUpperCase()) + '</span><span class="bb-user-name">' + esc(name) + '</span></a>' +
            '</div>';

        var scrim = document.createElement('div');
        scrim.id = 'bbScrim'; scrim.className = 'bb-scrim';

        document.body.insertBefore(scrim, document.body.firstChild);
        document.body.insertBefore(top, document.body.firstChild);
        document.body.insertBefore(side, document.body.firstChild);
        document.body.classList.add('bb-app');

        /* search: carry the query to Browse (browse.js reads ?q= / ?search=) */
        var form = document.getElementById('bbSearch');
        form.addEventListener('submit', function (e) {
            var q = document.getElementById('bbSearchInput').value.trim();
            e.preventDefault();
            window.location.href = 'browse.html' + (q ? '?q=' + encodeURIComponent(q) + '&search=' + encodeURIComponent(q) : '');
        });
        if (page === 'browse.html') {
            var pq = new URLSearchParams(window.location.search).get('q');
            if (pq) document.getElementById('bbSearchInput').value = pq;
        }

        /* mobile drawer */
        var burger = document.getElementById('bbBurger');
        function setDrawer(open) {
            document.body.classList.toggle('bb-drawer-open', open);
            burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
        burger.addEventListener('click', function () { setDrawer(!document.body.classList.contains('bb-drawer-open')); });
        scrim.addEventListener('click', function () { setDrawer(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });
        side.addEventListener('click', function (e) { if (e.target.closest('a.bb-nav-item') && window.innerWidth <= 900) setDrawer(false); });

        document.getElementById('bbLogout').addEventListener('click', doLogout);

        /* keep the sidebar link in view on long lists */
        var act = side.querySelector('.bb-nav-item.active');
        if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: 'nearest' }); } catch (e) { /* older browsers */ } }

        /* mirror badge counts onto the top-bar dots */
        function syncDots() {
            [['cartBadge', 'bbCartDot'], ['messagesBadge', 'bbMsgDot']].forEach(function (p) {
                var b = document.getElementById(p[0]), d = document.getElementById(p[1]);
                if (!b || !d) return;
                var n = parseInt((b.textContent || '0').trim(), 10) || 0;
                b.hidden = n < 1; d.hidden = n < 1;
            });
        }
        syncDots();
        if ('MutationObserver' in window) {
            var mo = new MutationObserver(syncDots);
            ['cartBadge', 'messagesBadge'].forEach(function (id) {
                var el = document.getElementById(id);
                if (el) mo.observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
            });
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
})();
