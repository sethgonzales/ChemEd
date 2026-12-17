import { template } from './html';

describe('questions that share a sentence', () => {
  it('splits off what they share, keeping whole words', () => {
    expect(
      template([
        'What is the atomic number of Carbon?',
        'What is the atomic number of Cesium?',
      ]),
    ).toEqual({
      shared: 'What is the atomic number of …?',
      parts: ['Carbon', 'Cesium'],
    });
  });

  it('keeps what varies readable when there are two things', () => {
    expect(
      template([
        'I sit in group 1, period 2. Which am I?',
        'I sit in group 18, period 3. Which am I?',
      ]),
    ).toEqual({
      shared: 'I sit in group …. Which am I?',
      parts: ['1, period 2', '18, period 3'],
    });
  });

  it('has nothing to vary when they’re all the same', () => {
    expect(template(['Which bond?', 'Which bond?'])).toEqual({
      shared: 'Which bond?',
      parts: ['', ''],
    });
  });
});
