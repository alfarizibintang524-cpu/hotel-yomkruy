import { createUserAction, deleteUserAction } from "../actions";
import ConfirmButton from "../confirm-button";
import { Notice, PageFrame, PageTitle } from "../components";
import { requireRole } from "../../lib/auth";
import { getPool } from "../../lib/db";

const roleLabels = { admin: "Admin", manager: "Manager", resepsionis: "Resepsionis" };

export default async function UsersPage({ searchParams }) {
  const user = await requireRole(["admin"]);
  const params = await searchParams;
  const [users] = await getPool().execute(
    "SELECT id, nama, username, password, role FROM users ORDER BY id",
  );

  return (
    <PageFrame user={user}>
      <PageTitle eyebrow="Administrasi" title="Kelola User" description="Kelola akun dan role pengguna aplikasi." />
      <Notice error={params?.error} success={params?.success} />
      <section className="panel" style={{ marginBottom: 22 }}>
        <div className="panel-header"><div><h2>Tambah user</h2><p className="muted">Password akan disimpan sebagai hash MD5.</p></div></div>
        <div className="panel-body">
          <form action={createUserAction}>
            <div className="form-grid">
              <div className="field"><label htmlFor="nama">Nama lengkap</label><input id="nama" name="nama" required maxLength={100} /></div>
              <div className="field"><label htmlFor="username">Username</label><input id="username" name="username" required minLength={3} maxLength={50} /></div>
              <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={4} maxLength={255} /></div>
              <div className="field"><label htmlFor="role">Role</label><select id="role" name="role" defaultValue="resepsionis"><option value="admin">Admin</option><option value="manager">Manager</option><option value="resepsionis">Resepsionis</option></select></div>
            </div>
            <div className="form-actions"><button className="button" type="submit">Tambah User</button></div>
          </form>
        </div>
      </section>
      <section className="panel">
        <div className="panel-header"><div><h2>Daftar user</h2><p className="muted">Daftar akun dan role yang terdaftar.</p></div></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Nama</th><th>Username</th><th>Password (MD5)</th><th>Role</th><th>Aksi</th></tr></thead>
          <tbody>{users.map((account) => <tr key={account.id}>
            <td><strong>{account.nama}</strong></td><td>{account.username}</td><td><code>{account.password}</code></td><td>{roleLabels[account.role]}</td>
            <td>{account.id === user.id ? <span className="muted">Akun Anda</span> : <form action={deleteUserAction}>
              <input type="hidden" name="id" value={account.id} /><ConfirmButton message={`Hapus user ${account.username}?`} />
            </form>}</td>
          </tr>)}</tbody>
        </table></div>
      </section>
    </PageFrame>
  );
}
