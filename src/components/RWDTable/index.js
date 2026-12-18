import React from 'react';
import useRWD from '../../hooks/useRWD';
import { Table, TableWrap } from 'ui';

/**
 * RWDTable Component
 * @param {Array} columns - an array of column configurations, e.g., [{ key: 'id', label: 'ID' }]
 * @param {Array} data - an array of data objects, e.g., [{ id: 1, name: 'John' }]
 * @param {Function} renderActions - an optional function to render action buttons for each row
 */
const RWDTable = ({ columns, data, renderActions }) => {
  const { isMobile } = useRWD();

  const renderTableHeader = () => {
    return (
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.label}</th>
          ))}
          {renderActions && <th>Actions</th>}
        </tr>
      </thead>
    );
  };

  const renderTableBody = () => {
    return (
      <tbody>
        {data.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {columns.map((col) => (
              <td key={col.key} data-label={col.label}>
                {row[col.key]}
              </td>
            ))}
            {renderActions && (
              <td className="text-right">{renderActions(row)}</td>
            )}
          </tr>
        ))}
      </tbody>
    );
  };

  const renderCardList = () => {
    return (
      <ul className="m-0 list-none p-0">
        {data.map((row, rowIndex) => (
          <li key={rowIndex} className="border-b border-line p-[15px] last:border-b-0">
            {columns.map((col) => (
              <div key={col.key} className="flex items-center py-2">
                <span className="mr-[15px] w-[100px] shrink-0 font-semibold text-fg-muted">{col.label}</span>
                <span className="grow break-words text-base text-fg">{row[col.key]}</span>
              </div>
            ))}
            {renderActions && (
              <div className="flex items-center py-2">
                <span className="mr-[15px] w-[100px] shrink-0 font-semibold text-fg-muted">Actions</span>
                <span className="grow break-words text-base text-fg">{renderActions(row)}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <TableWrap className="my-5 w-full">
      {isMobile ? (
        renderCardList()
      ) : (
        <Table>
          {renderTableHeader()}
          {renderTableBody()}
        </Table>
      )}
    </TableWrap>
  );
};

export default RWDTable;
