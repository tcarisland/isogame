import { render } from '@testing-library/react';
import App from './App';

test('renders the game canvases', () => {
  const { container } = render(<App />);
  expect(container.querySelectorAll('canvas.isoCanvas')).toHaveLength(2);
});
