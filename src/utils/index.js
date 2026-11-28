import clamp from 'lodash.clamp';

const getAbsolutePosition = ({ event, rootNode }) => {
  const rootBox = rootNode.getBoundingClientRect();

  const absX = ((event.clientX - rootBox.left) / rootBox.width) * 100;

  return absX;
};

const getRelativePosition = ({ event, rootNode, box }) => {
  const absX = getAbsolutePosition({ event, rootNode });
  const width = 100 - box.right - box.left; 
  const relX = (absX - box.left) / width * 100;

  return relX;
};

const splitPanes = (panes) => {
  const split = 100 / panes.value.length;

  for (let i = 0; i < panes.value.length; i++) {
    panes.value[i].box.left = i * split;
    panes.value[i].box.right = 100 - (i + 1) * split;
  }
};

export { 
  getAbsolutePosition,
  getRelativePosition,
  splitPanes,
};
