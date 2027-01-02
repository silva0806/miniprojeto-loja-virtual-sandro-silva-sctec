import { pool } from '../database';
import { testMovement } from './testsmovement';
import { testOrders } from './testsorders';
import { testPayments } from './testspayments';
import { testPeople } from './testspeople';
import { testProducts } from './testsproducts';
import { testPurchases } from './testspurchases';

async function runAll() {

    await testPeople();

    await testProducts();

    await testMovement();

    await testPurchases();

    await testOrders();

    await testPayments();
}

runAll().catch(console.error).finally(() => pool.end());
