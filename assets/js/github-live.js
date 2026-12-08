(function (root, factory) {
  var exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.DBLabsGitHub = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (root) {
  var CACHE_KEY = 'dblabs_gh_cache_v1';
  var CACHE_TTL_MS = 15 * 60 * 1000;

  function isCacheFresh(timestamp, now) {
    var current = typeof now === 'number' ? now : Date.now();
    return typeof timestamp === 'number' && current - timestamp < CACHE_TTL_MS;
  }

  function mergeGitHubStats(fallbackSnapshot, staticProjects, liveUser, liveRepos) {
    var summary = {
      publicRepos: fallbackSnapshot.publicRepos,
      originalRepos: fallbackSnapshot.originalRepos,
      followers: fallbackSnapshot.followers,
      stars: fallbackSnapshot.stars,
    };
    var repoStars = {};
    var repoPushed = {};

    (staticProjects || []).forEach(function (p) {
      repoStars[p.repoName] = typeof p.stars === 'number' ? p.stars : 0;
    });

    if (liveUser && typeof liveUser.public_repos === 'number') {
      summary.publicRepos = liveUser.public_repos;
    }
    if (liveUser && typeof liveUser.followers === 'number') {
      summary.followers = liveUser.followers;
    }

    if (Array.isArray(liveRepos) && liveRepos.length > 0) {
      var totalStars = 0;
      liveRepos.forEach(function (r) {
        if (!r || !r.name) return;
        var st = typeof r.stargazers_count === 'number' ? r.stargazers_count : 0;
        totalStars += st;
        repoStars[r.name] = st;
        if (r.pushed_at) repoPushed[r.name] = r.pushed_at;
      });
      summary.stars = totalStars;
    }

    return { summary: summary, repoStars: repoStars, repoPushed: repoPushed };
  }

  function applyStatsToDom(merged) {
    if (typeof document === 'undefined' || !merged) return;
    var map = {
      'gh-public-repos': merged.summary.publicRepos,
      'gh-total-stars': merged.summary.stars,
      'gh-followers': merged.summary.followers,
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.textContent = String(map[id]);
        el.setAttribute('data-countup-target', String(map[id]));
      }
    });

    document.querySelectorAll('[data-repo-stars]').forEach(function (el) {
      var repo = el.getAttribute('data-repo-stars');
      if (Object.prototype.hasOwnProperty.call(merged.repoStars, repo)) {
        el.textContent = String(merged.repoStars[repo]);
      }
    });
  }

  function readCache() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && isCacheFresh(parsed.timestamp)) return parsed.data;
    } catch (e) {
      /* ignore */
    }
    return null;
  }

  function writeCache(data) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: data }));
    } catch (e) {
      /* ignore */
    }
  }

  function fetchWithTimeout(url, timeoutMs) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs) : null;
    return fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl ? ctrl.signal : undefined,
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function hydrateGitHubStats() {
    if (!root.DBLabsData) return;
    var data = root.DBLabsData.PORTFOLIO_DATA;
    var username = data.profile.githubUsername;
    var fallback = mergeGitHubStats(data.profile.githubSnapshot, data.projects, null, null);
    applyStatsToDom(fallback);

    var cached = readCache();
    if (cached) {
      applyStatsToDom(cached);
      return;
    }

    if (typeof fetch !== 'function') return;
    Promise.all([
      fetchWithTimeout('https://api.github.com/users/' + encodeURIComponent(username), 4000),
      fetchWithTimeout('https://api.github.com/users/' + encodeURIComponent(username) + '/repos?per_page=100&sort=updated', 4000),
    ])
      .then(function (results) {
        var merged = mergeGitHubStats(data.profile.githubSnapshot, data.projects, results[0], results[1]);
        writeCache(merged);
        applyStatsToDom(merged);
      })
      .catch(function () {
        /* Silent fallback: static snapshot already rendered */
      });
  }

  return {
    isCacheFresh: isCacheFresh,
    mergeGitHubStats: mergeGitHubStats,
    hydrateGitHubStats: hydrateGitHubStats,
  };
});
