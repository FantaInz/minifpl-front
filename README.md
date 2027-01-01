# **MiniFPL Frontend**

A Fantasy Premier League web app built with **React** using a structure inspired by [**Bulletproof React**](https://github.com/alan2207/bulletproof-react/tree/master) and styled with **[Chakra UI v3](https://www.chakra-ui.com/)**.

### **Features**

- View **point predictions** from my FPL prediction module: [tuzuModel](https://github.com/FantaInz/tuzuModel)
- **Create and manage plans** for future gameweeks
- Generate a **Dream Team** for an available gameweek with a 100M Free Hit budget
- Available in **Polish and English**

---

## **Screenshots**

### **Solver Page**

View your squad from the last gameweek and start the solver.  
The last submitted solver settings are saved in the browser and restored on
return. Use **Reset settings** to clear them; the shared mini-league preference
remains the default league.
![Solver Page](screenshots/solver.png)

### **Plans Page**

Manage plans created by the solver for **both future and past gameweeks**.  
![Plans Page](screenshots/plans.png)

### **Predictions Page**

Filter, sort, and analyze **player predictions**. When the next gameweek is
available from your squad, the page loads the top 20 players by predicted points
over the next five available weeks. Sort by the range total, value (xPts per
£M), or points in a single gameweek; range totals include xMins overrides.
If the next gameweek cannot be determined, select one manually.
Previously submitted filters can be restored using **Restore saved filters**.
![Predictions Page](screenshots/search.png)

---

## **Run it Yourself**

### **1. Run the Backend**

Make sure the backend is running:  
[Backend Repository](https://github.com/FantaInz/BackEnd)

### **2. Clone the Repository**

```bash
git clone https://github.com/FantaInz/minifpl-front.git
cd minifpl-front
```

### **3️. Install Dependencies**

```bash
npm install
```

### **4. Start the Development Server**

```bash
npm run dev
```

Then visit:  
[**http://localhost:3000/**](http://localhost:3000/)

---

## **Run with Docker**

You can also run the app inside a **Docker container** using the provided `Dockerfile`.

## **Contact**

If you have any questions, feel free to reach out!
**Email:** [szymone25@gmail.com](mailto:szymone25@gmail.com)
