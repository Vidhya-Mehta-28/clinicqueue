import { useState, useEffect } from "react"

function User() {

    const [users, setUsers] = useState([])
    const [name, setName] = useState("")

    const fetchUsers = () => {
        fetch("http://localhost:3000/users")
            .then(res => res.json())
            .then(data => setUsers(data))
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const addUser = async () => {

        await fetch("http://localhost:3000/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name })
        })

        fetchUsers()
    }

    const deleteUser = async (id) => {

        await fetch(`http://localhost:3000/users/${id}`, {
            method: "DELETE"
        })

        fetchUsers()

    }

    return (

        <div>

            <h2>User CRUD</h2>

            <input
                placeholder="Enter name"
                onChange={(e) => setName(e.target.value)}
            />

            <button onClick={addUser}>Add</button>

            {
                users.map((u) => (
                    <div key={u.id}>
                        {u.name}
                        <button onClick={() => deleteUser(u.id)}>Delete</button>
                    </div>
                ))
            }

        </div>

    )

}

export default User