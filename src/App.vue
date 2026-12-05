<script setup lang="ts"></script>

<template>
  <header class="app-header">
    <div class="app-shell app-header__inner">
      <h1 class="app-brand">
        <a class="app-brand__link" href="#bench" aria-label="Synthesa, ke meja lab">
          <svg
            class="app-brand__logo"
            width="32"
            height="32"
            viewBox="0 0 32 32"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="0" y="0" width="32" height="32" rx="9" fill="currentColor" />
            <path
              d="M13 7h6v6l4.5 8.5a3 3 0 0 1-2.6 4.5H11.1a3 3 0 0 1-2.6-4.5L13 13V7Z"
              fill="none"
              stroke="var(--color-bg)"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <path
              d="M12.5 7h7"
              stroke="var(--color-bg)"
              stroke-width="2"
              stroke-linecap="round"
            />
            <circle cx="16" cy="21" r="1.6" fill="var(--color-accent)" />
          </svg>
          <span class="app-brand__word">Synthesa</span>
        </a>
      </h1>
    </div>
  </header>

  <main class="app-main">
    <div class="app-shell">
      <section id="bench" class="surface app-placeholder" aria-labelledby="bench-title">
        <h2 id="bench-title">Meja lab</h2>
        <p class="text-muted">Ketuk dua bahan untuk mencampurnya.</p>
      </section>
    </div>
  </main>

  <footer class="app-footer">
    <div class="app-shell">
      <p>Sandbox untuk rasa penasaran. Bukan panduan praktik di dunia nyata.</p>
    </div>
  </footer>
</template>

<style scoped>
.app-header {
  padding-top: env(safe-area-inset-top);
}

.app-header__inner {
  display: flex;
  align-items: center;
  min-height: 56px;
}

.app-brand {
  margin: 0;
  font-size: var(--text-lg);
  line-height: 1;
  letter-spacing: -0.01em;
}

.app-brand__link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--tap-min);
  color: var(--color-primary-strong);
  text-decoration: none;
}

.app-brand__link:hover {
  color: var(--color-primary);
}

.app-brand__logo {
  flex-shrink: 0;
}

.app-brand__word {
  font-family: var(--font-display);
  font-weight: var(--weight-black);
}

.app-main {
  padding-block: var(--space-4) var(--space-6);
}

.app-placeholder {
  padding: var(--space-5);
}

.app-placeholder h2 {
  margin-bottom: var(--space-2);
}

.app-footer {
  padding-block: var(--space-4) var(--space-6);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);
}

@media (min-width: 960px) {
  .app-header__inner {
    min-height: 72px;
  }
}
</style>
