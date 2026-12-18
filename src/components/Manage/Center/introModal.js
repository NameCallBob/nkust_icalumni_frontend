import React from 'react';
import { Sparkles, ClipboardCheck, CheckCircle2 } from 'lucide-react';
import { ModalSection, Alert, Modal } from 'ui';

const ThankYouModal = ({ show, handleClose }) => {

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="lg"
      variant="admin"
      title="哈摟系友～"
      icon={<Sparkles size={18} />}
      footer={
        <p className="text-center w-full m-0">請先到頁面左邊填寫個人資訊～</p>
      }
    >
      <Alert variant="warning" className="mb-6 flex-col text-center">
        <h3 className="text-lg font-bold">親愛的系友，請注意！</h3>
        <p>在開始使用系友會平台前，您需要完成兩個重要步驟：</p>
      </Alert>

      <ModalSection title="資料登錄檢查表" icon={<ClipboardCheck size={18} />}>
        <ul className="space-y-1">
          <li className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-ok" />個人資料登錄
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-ok" />工作/公司資料登錄
          </li>
        </ul>
      </ModalSection>

      <ModalSection title="完成資料登錄後，您將可以">
        <ul className="list-disc list-inside text-fg-muted space-y-1">
          <li>上傳個人、公司照片</li>
          <li>添加招募資訊</li>
          <li>登入各種商品</li>
        </ul>
      </ModalSection>
    </Modal>
  );
};

export default ThankYouModal;
