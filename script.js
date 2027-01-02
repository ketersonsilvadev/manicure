// ===== CONFIGURAÇÃO: mude aqui =====
const WHATSAPP = '5516994539621';            // DDI + DDD + número, só dígitos
const HORARIOS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const DIAS_FECHADOS = [0];      // 0 = domingo, 1 = segunda ... 6 = sábado

// ===== Atalho e estado (o que a cliente escolheu) =====
const $ = (id) => document.getElementById(id);
const hoje = new Date();
hoje.setHours(0, 0, 0, 0);

let mes = new Date(hoje.getFullYear(), hoje.getMonth(), 1); // mês na tela
let servico = document.querySelector('.service.active');
let data = null;
let hora = null;

// Só o atendimento a domicílio pede endereço
const emCasa = () => servico.dataset.name.includes('domicílio');

// ===== Resumo lateral =====
function atualizarResumo() {
  const { name, price, duration } = servico.dataset; // lê os data-* do botão
  $('addressField').hidden = !emCasa(); // mostra ou esconde o campo
  $('sumService').textContent = name;
  $('sumDuration').textContent = duration;
  $('sumPrice').textContent = Number(price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  $('sumDate').textContent = data ? data.toLocaleDateString('pt-BR') : 'Escolha um dia';
  $('sumTime').textContent = hora || 'Escolha um horário';
}

// Cria um elemento com classe e texto
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  el.className = classe;
  el.textContent = texto;
  return el;
}

// Um horário já passou?
function jaPassou(dia, horario) {
  const [h, m] = horario.split(':').map(Number);
  return new Date(dia).setHours(h, m) <= Date.now();
}

// ===== Calendário =====
function desenharCalendario() {
  const calendario = $('calendar');
  calendario.textContent = ''; // limpa antes de redesenhar

  const nome = mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  $('monthLabel').textContent = nome[0].toUpperCase() + nome.slice(1);
  $('prevMonth').disabled = mes <= hoje; // não volta para meses passados

  ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].forEach((d) =>
    calendario.append(criar('div', 'weekday', d)));

  // Espaços vazios até o dia da semana em que o mês começa
  for (let i = 0; i < mes.getDay(); i++) calendario.append(criar('span', 'day empty', ''));

  // Dia 0 do mês seguinte = último dia deste mês
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();

  for (let n = 1; n <= total; n++) {
    const dia = new Date(mes.getFullYear(), mes.getMonth(), n);
    const botao = criar('button', 'day', n);
    botao.type = 'button';
    botao.disabled = dia < hoje || DIAS_FECHADOS.includes(dia.getDay())
      || HORARIOS.every((h) => jaPassou(dia, h));
    if (data && dia.getTime() === data.getTime()) botao.classList.add('active');

    botao.addEventListener('click', () => {
      data = dia;
      hora = null; // trocou o dia, escolhe o horário de novo
      desenharCalendario();
      desenharHorarios();
      atualizarResumo();
    });
    calendario.append(botao);
  }
}

// ===== Horários =====
function desenharHorarios() {
  $('times').textContent = '';
  HORARIOS.forEach((h) => {
    const botao = criar('button', 'time', h);
    botao.type = 'button';
    botao.disabled = !data || jaPassou(data, h);
    if (h === hora) botao.classList.add('active');
    botao.addEventListener('click', () => {
      hora = h;
      desenharHorarios();
      atualizarResumo();
    });
    $('times').append(botao);
  });
}

// ===== Eventos =====
document.querySelectorAll('.service').forEach((botao) => {
  botao.addEventListener('click', () => {
    servico.classList.remove('active');
    botao.classList.add('active');
    servico = botao;
    atualizarResumo();
  });
});

$('prevMonth').addEventListener('click', () => {
  mes.setMonth(mes.getMonth() - 1);
  desenharCalendario();
});
$('nextMonth').addEventListener('click', () => {
  mes.setMonth(mes.getMonth() + 1);
  desenharCalendario();
});

// Mostra um aviso embaixo do botão
function avisar(texto, deuCerto) {
  const aviso = $('feedback');
  aviso.textContent = texto;
  aviso.style.display = 'block';
  aviso.style.background = deuCerto ? '#e6f0e9' : '#fbe4e4';
}

$('confirm').addEventListener('click', () => {
  const nome = $('clientName').value.trim();
  const telefone = $('clientPhone').value.replace(/\D/g, ''); // só números

  if (!data || !hora) return avisar('Escolha o dia e o horário.');
  if (jaPassou(data, hora)) return avisar('Esse horário já passou. Escolha outro.');
  if (!nome) return avisar('Digite seu nome.');
  if (telefone.length < 10) return avisar('Digite o WhatsApp com DDD.');
  const rua = $('clientStreet').value.trim();
  const numero = $('clientNumber').value.trim();
  const bairro = $('clientDistrict').value.trim();
  if (emCasa() && (!rua || !numero || !bairro)) return avisar('Preencha rua, número e bairro.');
  if (!WHATSAPP) return avisar('Falta colocar o número do Ateliê no script.js.');

  const mensagem = `Olá! Quero agendar:
Serviço: ${servico.dataset.name}
Data: ${$('sumDate').textContent}
Horário: ${hora}
Valor: ${$('sumPrice').textContent}
Nome: ${nome}
WhatsApp: ${telefone}${emCasa() ? `\nRua: ${rua}\nNúmero: ${numero}\nBairro: ${bairro}` : ''}`;

  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`, '_blank');
  avisar('Abrindo o WhatsApp. Envie a mensagem para concluir o pedido.', true);
});

// ===== Início =====
desenharCalendario();
desenharHorarios();
atualizarResumo();
