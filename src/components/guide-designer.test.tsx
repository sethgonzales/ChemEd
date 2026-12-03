import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DEFAULT_LOOK, type GuideLook } from '~/utils/guide-look';
import GuideDesigner from './guide-designer';

const start: GuideLook = { ...DEFAULT_LOOK, hair: 'short', coat: 'white' };

function renderDesigner(onCancel?: () => void) {
  const onDone = jest.fn();
  render(<GuideDesigner initial={start} onDone={onDone} onCancel={onCancel} />);
  return onDone;
}

const tab = (name: string) => screen.getByRole('tab', { name });
const group = (name: string) => screen.getByRole('radiogroup', { name });
const go = () => screen.getByRole('button', { name: 'Let’s go!' });

afterEach(() => jest.restoreAllMocks());

describe('the Guide’s design screen', () => {
  it('is a dialog showing the Guide being designed', () => {
    renderDesigner();
    const dialog = screen.getByRole('dialog', { name: 'Design your Guide' });
    expect(
      within(dialog).getByRole('img', { name: 'Your Guide' }),
    ).toBeInTheDocument();
  });

  it('keeps what the student already has, if they just press Let’s go!', () => {
    const onDone = renderDesigner();
    fireEvent.click(go());
    expect(onDone).toHaveBeenCalledWith(start);
  });

  it('offers every choice, grouped in tabs', () => {
    renderDesigner();
    const groups = {
      Body: ['Body type', 'Skin tone'],
      Face: ['Face shape', 'Eye colour', 'Facial hair'],
      Hair: ['Hair style', 'Hair colour'],
      Clothes: ['Shirt', 'Lab coat', 'Goggles'],
    };
    for (const [name, choices] of Object.entries(groups)) {
      fireEvent.click(tab(name));
      for (const choice of choices) expect(group(choice)).toBeVisible();
    }
  });

  it('builds the Guide from what the student picks', () => {
    const onDone = renderDesigner();
    fireEvent.click(tab('Hair'));
    fireEvent.click(
      within(group('Hair style')).getByRole('radio', { name: 'Curly' }),
    );
    fireEvent.click(
      within(group('Hair colour')).getByRole('radio', { name: 'Pink' }),
    );
    fireEvent.click(tab('Face'));
    fireEvent.click(
      within(group('Face shape')).getByRole('radio', { name: 'Round' }),
    );
    fireEvent.click(go());
    expect(onDone).toHaveBeenCalledWith({
      ...start,
      hair: 'curly',
      hairColor: 'pink',
      face: 'round',
    });
  });

  it('shows which option is picked', () => {
    renderDesigner();
    fireEvent.click(tab('Clothes'));
    const coats = group('Lab coat');
    expect(within(coats).getByRole('radio', { name: 'White' })).toBeChecked();
    fireEvent.click(within(coats).getByRole('radio', { name: 'Mint' }));
    expect(within(coats).getByRole('radio', { name: 'Mint' })).toBeChecked();
    expect(
      within(coats).getByRole('radio', { name: 'White' }),
    ).not.toBeChecked();
  });

  it('picks everything at random, so nobody has to pick and choose', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0); // the first of everything
    const onDone = renderDesigner();
    fireEvent.click(screen.getByRole('button', { name: 'Random' }));
    fireEvent.click(go());
    expect(onDone).toHaveBeenCalledWith({
      build: 'b1',
      face: 'classic',
      skin: 's1',
      hair: 'bald',
      hairColor: 'black',
      eyes: 'brown',
      facialHair: 'none',
      shirt: 'red',
      coat: 'white',
      goggles: 'classic',
    });
  });

  it('moves through options with the arrow keys', async () => {
    const user = userEvent.setup();
    const onDone = renderDesigner();
    fireEvent.click(tab('Clothes'));
    within(group('Lab coat')).getByRole('radio', { name: 'White' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(
      within(group('Lab coat')).getByRole('radio', { name: 'Light blue' }),
    ).toHaveFocus();
    fireEvent.click(go());
    expect(onDone).toHaveBeenCalledWith({ ...start, coat: 'lightBlue' });
  });

  it('can’t be closed on a first visit: the only way in is Let’s go!', () => {
    renderDesigner();
    expect(
      screen.queryByRole('button', { name: /close/i }),
    ).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('can be closed without saving when changing a Guide later', () => {
    const onCancel = jest.fn();
    const onDone = renderDesigner(onCancel);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onDone).not.toHaveBeenCalled();
  });
});
