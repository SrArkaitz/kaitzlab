// Genera el valor de ADMIN_PASSWORD_HASH:  node dist/auth/hash.js 'mi contraseña'
import * as argon2 from 'argon2';

async function main() {
  const password = process.argv[2] ?? '';
  if (password.length < 10) {
    console.error("Uso: node dist/auth/hash.js 'contraseña de al menos 10 caracteres'");
    process.exit(1);
  }
  console.log(Buffer.from(await argon2.hash(password)).toString('base64'));
}

main();
