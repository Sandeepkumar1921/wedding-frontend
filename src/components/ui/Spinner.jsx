const Spinner = ({ text = '' }) => (
  <div className="flex items-center justify-center gap-2">
    <div className="spinner-dark"></div>
    {text && <span className="font-ui text-sm text-gray-500">{text}</span>}
  </div>
);

export default Spinner;
