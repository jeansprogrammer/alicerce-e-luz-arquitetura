const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu e cabeçalho
const botao = $('.hamburguer');
const menu = $('.menu');
function alternarMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  botao.setAttribute('aria-expanded', abrir);
  botao.textContent = abrir ? '✕' : '☰';
}
botao.addEventListener('click', () => alternarMenu(!menu.classList.contains('aberto')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) {
    alternarMenu(false);
    botao.focus();
  }
});
addEventListener('scroll', () => $('.header').classList.toggle('rolou', scrollY > 10), { passive: true });
$$('[data-ano]').forEach(el => el.textContent = new Date().getFullYear());
$$('img').forEach(img => img.addEventListener('error', () => img.classList.add('sem-imagem')));

// Animações ao rolar
function contar(el) {
  const fim = Number(el.dataset.contar);
  const inicio = performance.now();
  const passo = agora => {
    const p = Math.min((agora - inicio) / 1200, 1);
    el.textContent = Math.round(fim * p);
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
if ('IntersectionObserver' in window && !semMovimento) {
  const observador = new IntersectionObserver(itens => itens.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add('visivel');
    $$('[data-contar]', target).forEach(contar);
    observador.unobserve(target);
  }), { threshold: 0.1 });
  $$('.servico, .projeto, blockquote, .etapas li, .duas > *, .numeros p, .cta .container').forEach(el => {
    el.classList.add('revelar');
    observador.observe(el);
  });
}

// Filtros e modal
const filtros = $$('[data-filtro]');
filtros.forEach(filtro => filtro.addEventListener('click', () => {
  filtros.forEach(f => f.setAttribute('aria-pressed', f === filtro));
  $$('[data-categoria]').forEach(card => {
    card.hidden = filtro.dataset.filtro !== 'Todos' && card.dataset.categoria !== filtro.dataset.filtro;
  });
}));

const modal = $('.modal');
if (modal) {
  $$('[data-categoria] button').forEach(card => card.addEventListener('click', () => {
    const img = $('img', card);
    const categoria = card.parentElement.dataset.categoria;
    $('img', modal).src = img.src;
    $('img', modal).alt = img.alt;
    $('h2', modal).textContent = $('h3', card).textContent;
    $('.tag', modal).textContent = categoria;
    $('.descricao', modal).textContent = card.dataset.descricao;
    $('.btn', modal).href = `contato.html?tipo=${categoria}`;
    modal.showModal();
  }));
  $('.fechar', modal).addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
}

// Formulário
const form = $('.form');
if (form) {
  const obrigatorios = $$('[required]', form);
  const telefone = form.elements.telefone;
  const enviar = $('[type="submit"]', form);
  const CHAVE = 'rascunho-contato';

  const erroDe = campo => {
    const valor = campo.value.trim();
    if (!valor) return 'Só falta preencher este campo.';
    if (campo.type === 'email' && !campo.validity.valid) return 'Confira o e-mail, algo parece faltar.';
    if (campo.type === 'tel' && valor.replace(/\D/g, '').length < 10) return 'Inclua o DDD, por favor.';
    return '';
  };
  const validar = campo => {
    const msg = erroDe(campo);
    campo.setAttribute('aria-invalid', Boolean(msg));
    campo.nextElementSibling.textContent = msg;
    return !msg;
  };
  const progresso = () => {
    const feitos = obrigatorios.filter(c => !erroDe(c)).length;
    const faltam = obrigatorios.length - feitos;
    $('progress', form).value = feitos;
    $('.passos', form).textContent = faltam ? `Falta${faltam > 1 ? 'm' : ''} ${faltam} campo${faltam > 1 ? 's' : ''}. Leva menos de 1 minuto.` : 'Tudo pronto, é só enviar!';
  };

  // Recupera o rascunho (some ao fechar a aba)
  try {
    const salvo = JSON.parse(sessionStorage.getItem(CHAVE)) || {};
    Object.entries(salvo).forEach(([nome, valor]) => {
      if (form.elements[nome]) form.elements[nome].value = valor;
    });
  } catch {}
  const tipo = new URLSearchParams(location.search).get('tipo');
  if (tipo) form.elements.tipo.value = tipo;
  progresso();

  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') validar(e.target);
    progresso();
    try { sessionStorage.setItem(CHAVE, JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {}
  });

  telefone.addEventListener('blur', () => {
    let n = telefone.value.replace(/\D/g, '');
    if (n.length > 11 && n.startsWith('55')) n = n.slice(2);
    if (n.length === 10 || n.length === 11) telefone.value = n.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalidos = obrigatorios.filter(c => !validar(c));
    if (invalidos.length) return invalidos[0].focus();
    enviar.disabled = true;
    enviar.textContent = 'Enviando…';
    setTimeout(() => {
      const nome = form.elements.nome.value.trim().split(' ')[0];
      try { sessionStorage.removeItem(CHAVE); } catch {}
      form.hidden = true;
      const sucesso = $('.sucesso');
      $('h2', sucesso).textContent = `Obrigado, ${nome}!`;
      sucesso.hidden = false;
      sucesso.focus();
    }, 800);
  });
}
