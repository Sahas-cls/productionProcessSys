import { Fragment } from "react";

// Long names break after a separator rather than in the middle of a word
const FileName = ({ name }) =>
  name
    .split(/(?<=[_\-. ])/)
    .map((part, index) => (
      <Fragment key={index}>
        {part}
        <wbr />
      </Fragment>
    ));

export default FileName;
