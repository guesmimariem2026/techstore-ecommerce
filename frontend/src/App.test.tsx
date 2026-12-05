import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { App } from './App';

describe('Tests Composant Principal TechStore', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          json: () => Promise.resolve([]),
        })
      )
    );
  });

  it('affiche le titre TechStore et les boutons de navigation', () => {
    render(<App />);
    expect(screen.getByText(/TechStore/i)).toBeInTheDocument();
    expect(screen.getByText(/Boutique/i)).toBeInTheDocument();
    expect(screen.getByText(/Connexion \/ Inscription/i)).toBeInTheDocument();
  });

  it('affiche le champ de recherche de produits', () => {
    render(<App />);
    const searchInput = screen.getByPlaceholderText(/Rechercher un produit/i);
    expect(searchInput).toBeInTheDocument();
  });
});