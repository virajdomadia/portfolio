import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Projects from '@/components/Projects/Projects'

describe('Projects', () => {
  it('renders four case rows, each with a framed screenshot, live + source links and an honest status', () => {
    const { container } = render(<Projects />)
    expect(container.querySelector('section#projects')).toBeTruthy()
    expect(container.querySelectorAll('section#projects article')).toHaveLength(4)
    expect(screen.getAllByRole('img', { name: /^Screenshot of / })).toHaveLength(4)
    expect(screen.getByText('tripsmith.virajdomadia.com')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Open live/ })).toHaveLength(4)
    expect(screen.getAllByRole('link', { name: 'Source' })).toHaveLength(4)
    expect(screen.getByRole('heading', { level: 3, name: 'Tripsmith' })).toBeInTheDocument()
    expect(screen.queryByText(/In build/)).toBeNull()
    expect(screen.getAllByText(/· v4 · complete$/)).toHaveLength(4)
    expect(screen.getByRole('link', { name: 'All repos on GitHub' })).toHaveAttribute('href', 'https://github.com/virajdomadia')
  })
  it('every project has a detail page: "View project →" and a linked title', () => {
    render(<Projects />)
    const links = screen.getAllByRole('link', { name: 'View project →' })
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/projects/tripsmith', '/projects/frontrow', '/projects/pagecraft', '/projects/platter'])
    expect(screen.getByRole('link', { name: 'Tripsmith' })).toHaveAttribute('href', '/projects/tripsmith')
    expect(screen.getByRole('link', { name: 'Platter' })).toHaveAttribute('href', '/projects/platter')
  })
})
