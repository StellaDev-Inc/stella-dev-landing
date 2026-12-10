import video from './upserve-demo.json';

export const videoCase = video;
export const canvasDirectory = '/demos/upserve/' + video.bundle + '/canvas/';
export function canvasAt(step: number) {
  const query = new URLSearchParams({project: 'upserve', scenario: video.scenario, step: String(step), view: 'focus'});
  return canvasDirectory + 'index.html?' + query;
}
