import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'
import { ThemeProvider } from '../store/ThemeContext.jsx'
import { FinanceProvider } from '../store/FinanceContext.jsx'

function renderApp() {
  return render(
    <ThemeProvider>
      <FinanceProvider>
        <App />
      </FinanceProvider>
    </ThemeProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('integração: transações', () => {
  it('adiciona uma despesa, vê no dashboard e remove na tela de transações', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: /\+ Nova transação/i }))
    const dialog = await screen.findByRole('dialog')
    const w = within(dialog)

    await user.type(w.getByLabelText(/Valor/i), '50,90')
    await user.type(w.getByLabelText(/Descrição/i), 'Almoço')
    // Categoria padrão "Alimentação" já fica selecionada para despesa
    await user.click(w.getByRole('button', { name: /Salvar/i }))

    // Saldo atualiza
    expect(screen.getByTestId('dashboard-expense').textContent).toMatch(/50,90/)

    // Vai para Transações e remove
    await user.click(screen.getByRole('button', { name: /Transações/i }))
    const list = await screen.findByTestId('transactions-list')
    expect(within(list).getByText('Almoço')).toBeInTheDocument()

    await user.click(within(list).getByRole('button', { name: /Apagar transação/i }))
    expect(screen.queryByTestId('transactions-list')).not.toBeInTheDocument()
  })

  it('adiciona uma entrada e o saldo fica positivo', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: /\+ Nova transação/i }))
    const dialog = await screen.findByRole('dialog')
    const w = within(dialog)
    await user.click(w.getByRole('button', { name: /^Entrada$/i }))
    await user.type(w.getByLabelText(/Valor/i), '1500')
    await user.click(w.getByRole('button', { name: /Salvar/i }))

    expect(screen.getByTestId('dashboard-income').textContent).toMatch(/1\.500,00/)
    expect(screen.getByTestId('dashboard-balance').textContent).toMatch(/1\.500,00/)
  })
})

describe('integração: dark mode', () => {
  it('toggle adiciona a classe dark no html', async () => {
    const user = userEvent.setup()
    renderApp()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    await user.click(screen.getByRole('button', { name: /Alternar tema/i }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})

describe('integração: configurações', () => {
  it('muda dia de início e persiste no localStorage', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(screen.getByRole('button', { name: /Ajustes/i }))
    const startInput = await screen.findByLabelText(/Dia de início/i)
    fireEvent.change(startInput, { target: { value: '15' } })

    const stored = JSON.parse(localStorage.getItem('meudin:state:v1'))
    expect(stored.startDay).toBe(15)
  })

  it('reset apaga transações', async () => {
    const user = userEvent.setup()
    renderApp()
    // Adiciona uma transação
    await user.click(screen.getByRole('button', { name: /\+ Nova transação/i }))
    const dialog = await screen.findByRole('dialog')
    const w = within(dialog)
    await user.type(w.getByLabelText(/Valor/i), '10')
    await user.click(w.getByRole('button', { name: /Salvar/i }))
    expect(screen.getByTestId('dashboard-expense').textContent).toMatch(/10,00/)

    // Vai em Ajustes e reseta
    await user.click(screen.getByRole('button', { name: /Ajustes/i }))
    await user.click(await screen.findByRole('button', { name: /Limpar cache e resetar conta/i }))
    const confirmDialog = await screen.findByRole('dialog')
    await user.click(within(confirmDialog).getByRole('button', { name: /Sim, apagar tudo/i }))

    // Volta para o dashboard e verifica
    await user.click(screen.getByRole('button', { name: /Início/i }))
    expect(screen.getByTestId('dashboard-expense').textContent).toMatch(/0,00/)
  })

  it('valida que valor zero mostra erro', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(screen.getByRole('button', { name: /\+ Nova transação/i }))
    const dialog = await screen.findByRole('dialog')
    const w = within(dialog)
    await user.click(w.getByRole('button', { name: /Salvar/i }))
    expect(await w.findByRole('alert')).toHaveTextContent(/maior que zero/i)
  })
})
