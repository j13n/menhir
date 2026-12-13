import sortableSize from "virtual:menhir-sizes/sortable";

import { sortableDoc } from "../../../componentDocs/sortable";
import ComponentPage from "../../../components/ComponentPage";
import {
  sortableExample,
  sortableSectionCode,
} from "../../../examples/sortable";

export default function SortablePage() {
  return (
    <ComponentPage
      {...sortableDoc}
      size={sortableSize}
      example={sortableExample}
      sectionCode={sortableSectionCode}
    />
  );
}
