import { LineCharacter } from "../constants";
import { showError } from "../errors";
import { createPerson, deletePerson, findPersonById, listPeople, updatePerson } from "../people";
import { Person } from "../types";

async function findPerson() {
    try {
        //consultando um person pelo ID
        let logPerson = 'person não encontrado';
        const person = await findPersonById(1);
        if (person) {
            logPerson = `Pessoa encontrada: ${JSON.stringify(person)}`;
        }
        console.log(LineCharacter);
        console.log('Localizando pessoa com ID 1...');
        console.log(logPerson);
        console.log(LineCharacter);
    } catch (error) {
        showError(error, 'Erro ao localizar pessoa');
    }
}

async function listAllPerson() {
    try {
        //listando pessoas        
        const list = await listPeople();
        let peopleList = LineCharacter + '\n';
        peopleList += 'Listagem de pessoas' + '\n';
        peopleList += LineCharacter + '\n';
        peopleList += 'ID     | Nome                                               | documento         | email' + '\n';
        peopleList += LineCharacter + '\n';
        for (const person of list) {
            peopleList +=
                `${person.id.toString().padStart(6)} | ${person.nome.padEnd(50)} | ${person.documento.padEnd(14)} | ${person.email.padEnd(50)}`
                + '\n';
        }
        peopleList += LineCharacter;

        console.log(peopleList);

    } catch (error) {
        showError(error, 'Erro ao listar pessoas');
    }
}

async function createNewPerson(person: Omit<Person, 'id'>): Promise<number | undefined> {
    try {
        const personId = await createPerson(person);

        console.log(`Pessoa cadastrada com sucesso! ID: ${personId}`);
        return personId;

    } catch (error) {
        showError(error, 'Erro ao cadastrar pessoa');
    }
}

async function updateExistingPerson(person: Person) {
    try {
        await updatePerson(person);

        console.log(`Pessoa atualizada com sucesso! ID: ${person.id}`);

    } catch (error) {
        showError(error, 'Erro ao atualizar pessoa');
    }
}

async function testdeletePerson(id: number) {
    try {
        const deleted = await deletePerson(id);
        if (deleted) {
            console.log(`Pessoa com ID ${id} deletada com sucesso!`);
        }
    } catch (error) {
        showError(error, 'Erro ao deletar pessoa');
    }
}

export async function testPeople() {
    console.log(LineCharacter);
    console.log('Requisitos de pessoas...');
    console.log(LineCharacter);

    await findPerson();

    let dateTimeNow = Date.now().toString();
    let documento = dateTimeNow.slice(-11);
    let nome = 'Pessoa ' + documento;
    const email = 'pessoa.' + documento + '@example.com';

    const newPerson = {
        nome: nome,
        email: email,
        documento: documento
    };
    const newPersonId = await createNewPerson(newPerson);

    // criando um novo person
    dateTimeNow = Date.now().toString();
    documento = dateTimeNow.slice(-11);
    nome = 'Pessoa ' + documento;
    const emailError = 'pessoa.' + documento + 'example.com'; // Proposital email errado para testar a validação de email

    const newPersonError = {
        nome: nome,
        email: emailError,
        documento: documento
    };
    await createNewPerson(newPersonError);

    await listAllPerson();

    // criando um novo person CNPJ    
    documento = Date.now().toString().padStart(14, '0');
    nome = 'Pessoa CNPJ ' + documento;
    let emailPersonCnpj = 'pessoa.' + documento + '@example.com';

    const newPersonCnpj = {
        nome: nome,
        email: emailPersonCnpj,
        documento: documento
    };
    const newPersonCnpjId = await createNewPerson(newPersonCnpj);

    await listAllPerson();
   
    let newPersonCnpjInvalid;
    // criando um novo person CNPJ com documento inválido   
    for (let i = 0; i < 5; i++) {
        switch (i) {
            case 0:
                documento = '1234567890a';
                break;
            case 1:
                documento = '1234567890';
                break;
            case 2:
                documento = '123456789012';
                break;
            case 3:
                documento = '123.456.789-01';
                break;
            case 4:
                documento = '';
                break;
        }
        
        nome = 'Pessoa CNPJ ' + documento;
        emailPersonCnpj = 'pessoa.' + i + '@example.com';

        newPersonCnpjInvalid = {
            nome: nome,
            email: emailPersonCnpj,
            documento: documento
        };
        await createNewPerson(newPersonCnpjInvalid);
    }
    await listAllPerson();    

    // Teste cadastro duplicado
    newPersonCnpj.email = Date.now().toString().padStart(14, '0') + '@exemple.com';
    await createNewPerson(newPersonCnpj);

    await listAllPerson();

    // atualiza person    
    if (newPersonId) {
        const personOk = {
            id: newPersonId,
            nome: newPerson.nome + Date.now().toString(),
            email: newPerson.email,
            documento: '99999999999'
        };
        await updateExistingPerson(personOk);

        personOk.id = 22;
        personOk.documento = '123';

        await updateExistingPerson(personOk);

        const personError = {
            id: newPersonId,
            nome: newPerson.nome + Date.now().toString(),
            email: 'thiago.ramos@example.com', // email de outro person
            documento: '99999999999'
        };

        await updateExistingPerson(personError);
    }

    await listAllPerson();

    console.log(LineCharacter);
    console.log(`Teste deletar pessoa com ID ${newPersonId}`);
    if (newPersonId) {
        await testdeletePerson(newPersonId);
    }
    console.log(LineCharacter);

    console.log(LineCharacter);
    console.log(`Teste deletar pessoa CNPJ com ID ${newPersonCnpjId}`);
    if (newPersonCnpjId) {
        await testdeletePerson(newPersonCnpjId);
    }
    console.log(LineCharacter);

    console.log(`Teste deletar pessoa com ID 1, com pedidos associados`);
    await testdeletePerson(1);
    console.log(LineCharacter);   

    console.log(`Teste deletar pessoa inexistente com ID 999999`);
    await testdeletePerson(999999);
    console.log(LineCharacter);

    await listAllPerson();
}
