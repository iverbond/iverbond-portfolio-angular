import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Animations « scrub » du site public : elles avancent ET reculent
 * avec la molette. Tout est désactivé si le visiteur a demandé
 * de réduire les animations (réglage système).
 * Renvoie une fonction de nettoyage.
 */
export function initScrollFx(root: HTMLElement): () => void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ───── Défilement fluide (Lenis) synchronisé avec ScrollTrigger ─────
  let lenis: Lenis | undefined;
  const raf = (time: number) => lenis?.raf(time * 1000);
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -70 }, prevent: (n) => n.hasAttribute?.('data-lenis-prevent') });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  }

  const ctx = gsap.context(() => {
    const mm = gsap.matchMedia();

    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 900px)' },
      (c) => {
        const { motion, desktop } = c.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        // 1. Accueil : le nom se disperse, le portrait recule
        const hero = root.querySelector<HTMLElement>('.hero');
        if (hero) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } });
          tl.to(hero.querySelectorAll('.name .l'), {
            yPercent: (i) => -40 - ((i * 37) % 90),
            rotate: (i) => ((i % 2 ? 1 : -1) * (6 + ((i * 13) % 14))),
            opacity: 0,
            stagger: 0.03,
            ease: 'none',
          }, 0)
            .to(hero.querySelector('.portrait'), { yPercent: 18, scale: 0.9, opacity: 0.4, ease: 'none' }, 0)
            .to(hero.querySelectorAll('.roles, .tagline, .meta'), { y: -60, opacity: 0, stagger: 0.05, ease: 'none' }, 0)
            .to(hero.querySelector('.glow'), { scale: 1.6, opacity: 0.3, ease: 'none' }, 0);
        }

        // 2. Bandeau : accélère dans le sens du scroll
        const track = root.querySelector('.marquee .track');
        if (track) {
          gsap.fromTo(track, { x: 0 }, {
            x: -400, ease: 'none',
            scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 1 },
          });
        }

        // 3. Manifeste : les mots s'allument un à un
        const words = root.querySelectorAll('.manifesto .w');
        if (words.length) {
          gsap.fromTo(words, { opacity: 0.12 }, {
            opacity: 1, stagger: 0.08, ease: 'none',
            scrollTrigger: { trigger: '.manifesto .lead', start: 'top 80%', end: 'bottom 35%', scrub: true },
          });
        }

        // 4. Frise : la ligne se dessine au fil de la lecture
        const fill = root.querySelector('.timeline .line-fill');
        if (fill) {
          gsap.fromTo(fill, { scaleY: 0 }, {
            scaleY: 1, ease: 'none',
            scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true },
          });
        }

        // 5. Projets : section épinglée, défilement horizontal (ordinateur)
        const section = root.querySelector<HTMLElement>('#projets');
        const pin = root.querySelector<HTMLElement>('#projets .pin');
        const list = root.querySelector<HTMLElement>('#projets .list');
        if (desktop && section && pin && list) {
          const distance = () => {
            const cs = getComputedStyle(pin);
            const inner = pin.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            return Math.max(0, list.scrollWidth - inner);
          };
          gsap.to(list, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: section, start: 'top top', end: () => `+=${distance() + window.innerHeight * 0.4}`,
              pin: true, scrub: 0.8, invalidateOnRefresh: true,
            },
          });
        }

        // 6. Album : chaque photo glisse à sa propre vitesse (profondeur)
        root.querySelectorAll<HTMLElement>('#memories .grid li').forEach((li, i) => {
          gsap.fromTo(li, { '--py': `${-6 - (i % 3) * 4}%` }, {
            '--py': `${6 + (i % 3) * 4}%`, ease: 'none',
            scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        // 7. Contact : le titre grandit en arrivant
        const h2 = root.querySelector('#contact h2');
        if (h2) {
          gsap.fromTo(h2, { scale: 0.82, opacity: 0.25 }, {
            scale: 1, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: h2, start: 'top 95%', end: 'top 45%', scrub: true },
          });
        }
      },
    );
  }, root);

  // Les images et le contenu de l'API changent les hauteurs : on recalcule.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', refresh);
  const t = setTimeout(refresh, 600);

  return () => {
    clearTimeout(t);
    window.removeEventListener('load', refresh);
    ctx.revert();
    gsap.ticker.remove(raf);
    lenis?.destroy();
  };
}
