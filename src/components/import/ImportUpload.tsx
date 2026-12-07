import { useRef } from 'react';
import { FileUpload } from 'primereact/fileupload';

interface ImportUploadProps {
  busy: boolean;
  onFile: (file: File) => void;
}

export function ImportUpload({ busy, onFile }: ImportUploadProps) {
  const upload = useRef<FileUpload>(null);

  return (
    <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
      <i className="pi pi-upload" style={{ fontSize: 32, color: 'var(--color-primary-muted)', display: 'block', marginBottom: 12 }} />
      <p style={{ margin: '0 0 4px', fontWeight: 600 }}>Importar a fatura do cartão Nubank</p>
      <p style={{ margin: '0 0 16px', color: 'var(--color-text-soft)', fontSize: 14 }}>
        Escolha o arquivo CSV da fatura. Você revisa tudo antes de gravar.
      </p>
      <FileUpload
        ref={upload}
        mode="basic"
        name="file"
        accept=".csv,text/csv"
        maxFileSize={1_000_000}
        auto
        customUpload
        disabled={busy}
        chooseLabel={busy ? 'Lendo arquivo…' : 'Escolher arquivo CSV'}
        uploadHandler={(e) => {
          const file = e.files[0];
          upload.current?.clear(); // permite escolher o mesmo arquivo de novo
          if (file) onFile(file);
        }}
      />
    </div>
  );
}
